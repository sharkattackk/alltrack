"""Password vault backed by a KeePass (.kdbx) file.

The file lives at settings.vault_path and is mirrored to S3 when a bucket is
configured. The master password is only ever held in memory while the vault
is unlocked; it is never written anywhere.
"""

import logging
import threading
import uuid
from datetime import datetime, timedelta, timezone
from functools import lru_cache
from pathlib import Path

from pykeepass import PyKeePass, create_database
from pykeepass.exceptions import CredentialsError

from app.config import Settings, get_settings
from app.services.vault_storage import S3VaultStorage, StorageError

logger = logging.getLogger("uvicorn.error")

EMAIL_PROPERTY = "email"
SUBSCRIPTION_PROPERTY = "alltrack_subscription_id"


class VaultError(Exception):
    """Base class for vault problems the API translates into HTTP errors."""


class VaultLocked(VaultError):
    pass


class VaultNotInitialized(VaultError):
    pass


class VaultAlreadyInitialized(VaultError):
    pass


class WrongMasterPassword(VaultError):
    pass


class EntryNotFound(VaultError):
    pass


class VaultService:
    def __init__(self, settings: Settings) -> None:
        self.path = Path(settings.vault_path).resolve()
        self.storage = S3VaultStorage(settings) if settings.vault_s3_enabled else None
        self.auto_lock = timedelta(minutes=settings.vault_auto_lock_minutes)

        self._kp: PyKeePass | None = None
        self._lock = threading.RLock()
        self._last_activity: datetime | None = None
        self._last_synced_at: datetime | None = None
        self._pending_upload = False
        self._remote_exists: bool | None = None  # cached; None means not checked yet

    # ------------------------------------------------------------------ state

    def status(self) -> dict:
        with self._lock:
            self._expire_if_idle()
            return {
                "initialized": self._is_initialized(),
                "locked": self._kp is None,
                "storage": "s3" if self.storage else "local",
                "pending_upload": self._pending_upload,
                "last_synced_at": self._last_synced_at,
                "auto_lock_minutes": int(self.auto_lock.total_seconds() // 60),
                "entry_count": len(self._kp.entries) if self._kp else None,
            }

    def initialize(self, master_password: str) -> None:
        with self._lock:
            if self._is_initialized():
                raise VaultAlreadyInitialized("A vault already exists")
            self.path.parent.mkdir(parents=True, exist_ok=True)
            self._kp = create_database(str(self.path), password=master_password)
            self._touch()
            self._push()

    def unlock(self, master_password: str) -> None:
        with self._lock:
            self._refresh_local_copy()
            if not self.path.exists():
                raise VaultNotInitialized("No vault exists yet")
            try:
                self._kp = PyKeePass(str(self.path), password=master_password)
            except CredentialsError as exc:
                raise WrongMasterPassword("Wrong master password") from exc
            self._touch()
            if self._pending_upload:
                self._push()

    def lock(self) -> None:
        with self._lock:
            self._kp = None
            self._last_activity = None

    def sync(self) -> None:
        """Retry a failed upload. Raises StorageError if it fails again."""
        with self._lock:
            self._require_unlocked()
            self._push(raise_on_failure=True)

    # ---------------------------------------------------------------- entries

    def list_entries(self) -> list[dict]:
        with self._lock:
            kp = self._require_unlocked()
            return sorted((self._to_dict(e) for e in kp.entries), key=lambda e: e["title"].lower())

    def get_entry(self, entry_id: str) -> dict:
        with self._lock:
            return self._to_dict(self._find(entry_id))

    def get_password(self, entry_id: str) -> str:
        with self._lock:
            return self._find(entry_id).password or ""

    def create_entry(self, data: dict) -> dict:
        with self._lock:
            kp = self._require_unlocked()
            entry = kp.add_entry(
                kp.root_group,
                data["title"],
                data.get("username") or "",
                data["password"],
                url=data.get("url"),
                notes=data.get("notes"),
                force_creation=True,  # KeePass allows duplicate titles; pykeepass blocks them by default
            )
            self._set_property(entry, EMAIL_PROPERTY, data.get("email"))
            self._set_property(entry, SUBSCRIPTION_PROPERTY, data.get("subscription_id"))
            self._save()
            return self._to_dict(entry)

    def update_entry(self, entry_id: str, changes: dict) -> dict:
        with self._lock:
            entry = self._find(entry_id)
            for field in ("title", "username", "password", "url", "notes"):
                if field in changes:
                    setattr(entry, field, changes[field] or ("" if field in ("username", "password") else None))
            if "email" in changes:
                self._set_property(entry, EMAIL_PROPERTY, changes["email"])
            if "subscription_id" in changes:
                self._set_property(entry, SUBSCRIPTION_PROPERTY, changes["subscription_id"])
            entry.touch(modify=True)
            self._save()
            return self._to_dict(entry)

    def delete_entry(self, entry_id: str) -> None:
        with self._lock:
            entry = self._find(entry_id)
            entry.delete()
            self._save()

    # --------------------------------------------------------------- internal

    def _is_initialized(self) -> bool:
        if self.path.exists():
            return True
        if self.storage is None:
            return False
        if self._remote_exists is None:
            try:
                self._remote_exists = self.storage.exists()
            except StorageError as exc:
                logger.warning("Could not check %s: %s", self.storage.description, exc)
                self._remote_exists = False
        return self._remote_exists

    def _refresh_local_copy(self) -> None:
        """Pull the remote copy before unlocking, unless local changes are still waiting to upload."""
        if self.storage is None or self._pending_upload:
            return
        try:
            if self.storage.download(self.path):
                self._remote_exists = True
                self._last_synced_at = datetime.now(timezone.utc)
        except StorageError as exc:
            if self.path.exists():
                logger.warning("Using local vault copy; could not download from S3: %s", exc)
            else:
                raise

    def _push(self, raise_on_failure: bool = False) -> None:
        if self.storage is None:
            return
        try:
            self.storage.upload(self.path)
            self._pending_upload = False
            self._remote_exists = True
            self._last_synced_at = datetime.now(timezone.utc)
        except StorageError as exc:
            self._pending_upload = True
            logger.warning("Vault saved locally but upload to S3 failed: %s", exc)
            if raise_on_failure:
                raise

    def _save(self) -> None:
        assert self._kp is not None
        self._kp.save()
        self._touch()
        self._push()

    def _require_unlocked(self) -> PyKeePass:
        self._expire_if_idle()
        if self._kp is None:
            raise VaultLocked("Vault is locked")
        self._touch()
        return self._kp

    def _expire_if_idle(self) -> None:
        if self._kp is not None and self._last_activity is not None:
            if datetime.now(timezone.utc) - self._last_activity > self.auto_lock:
                logger.info("Vault auto-locked after inactivity")
                self.lock()

    def _touch(self) -> None:
        self._last_activity = datetime.now(timezone.utc)

    def _find(self, entry_id: str):
        kp = self._require_unlocked()
        try:
            entry_uuid = uuid.UUID(hex=entry_id)
        except ValueError as exc:
            raise EntryNotFound("Entry not found") from exc
        entry = kp.find_entries(uuid=entry_uuid, first=True)
        if entry is None:
            raise EntryNotFound("Entry not found")
        return entry

    @staticmethod
    def _set_property(entry, name: str, value) -> None:
        if value is None or value == "":
            if name in entry.custom_properties:
                entry.delete_custom_property(name)
        else:
            entry.set_custom_property(name, str(value))

    @staticmethod
    def _to_dict(entry) -> dict:
        props = entry.custom_properties
        subscription_id = props.get(SUBSCRIPTION_PROPERTY)
        return {
            "id": entry.uuid.hex,
            "title": entry.title or "",
            "username": entry.username or None,
            "email": props.get(EMAIL_PROPERTY) or None,
            "url": entry.url or None,
            "notes": entry.notes or None,
            "subscription_id": int(subscription_id) if subscription_id and subscription_id.isdigit() else None,
            "updated_at": entry.mtime,
        }


@lru_cache
def get_vault_service() -> VaultService:
    return VaultService(get_settings())
