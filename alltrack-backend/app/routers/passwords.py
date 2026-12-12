"""Password vault endpoints.

The vault is a KeePass file managed by app.services.vault. Passwords are never
included in list responses; each one is fetched individually on reveal.
"""

from fastapi import APIRouter, Depends, HTTPException, Response, status

from app.schemas.password import (
    EntryCreate,
    EntryPassword,
    EntryRead,
    EntryUpdate,
    MasterPassword,
    VaultStatus,
)
from app.services.vault import (
    EntryNotFound,
    VaultAlreadyInitialized,
    VaultLocked,
    VaultNotInitialized,
    VaultService,
    WrongMasterPassword,
    get_vault_service,
)
from app.services.vault_storage import StorageError

router = APIRouter(prefix="/passwords", tags=["passwords"])

ERROR_STATUS = {
    VaultLocked: status.HTTP_423_LOCKED,
    VaultNotInitialized: status.HTTP_409_CONFLICT,
    VaultAlreadyInitialized: status.HTTP_409_CONFLICT,
    WrongMasterPassword: status.HTTP_401_UNAUTHORIZED,
    EntryNotFound: status.HTTP_404_NOT_FOUND,
    StorageError: status.HTTP_502_BAD_GATEWAY,
}


def translate(exc: Exception) -> HTTPException:
    for error_type, code in ERROR_STATUS.items():
        if isinstance(exc, error_type):
            return HTTPException(code, str(exc))
    raise exc


@router.get("/status", response_model=VaultStatus)
def read_status(vault: VaultService = Depends(get_vault_service)) -> dict:
    return vault.status()


@router.post("/init", response_model=VaultStatus, status_code=status.HTTP_201_CREATED)
def initialize_vault(payload: MasterPassword, vault: VaultService = Depends(get_vault_service)) -> dict:
    try:
        vault.initialize(payload.master_password)
    except Exception as exc:
        raise translate(exc) from exc
    return vault.status()


@router.post("/unlock", response_model=VaultStatus)
def unlock_vault(payload: MasterPassword, vault: VaultService = Depends(get_vault_service)) -> dict:
    try:
        vault.unlock(payload.master_password)
    except Exception as exc:
        raise translate(exc) from exc
    return vault.status()


@router.post("/lock", response_model=VaultStatus)
def lock_vault(vault: VaultService = Depends(get_vault_service)) -> dict:
    vault.lock()
    return vault.status()


@router.post("/sync", response_model=VaultStatus)
def sync_vault(vault: VaultService = Depends(get_vault_service)) -> dict:
    try:
        vault.sync()
    except Exception as exc:
        raise translate(exc) from exc
    return vault.status()


@router.get("/entries", response_model=list[EntryRead])
def list_entries(vault: VaultService = Depends(get_vault_service)) -> list[dict]:
    try:
        return vault.list_entries()
    except Exception as exc:
        raise translate(exc) from exc


@router.post("/entries", response_model=EntryRead, status_code=status.HTTP_201_CREATED)
def create_entry(payload: EntryCreate, vault: VaultService = Depends(get_vault_service)) -> dict:
    try:
        return vault.create_entry(payload.model_dump())
    except Exception as exc:
        raise translate(exc) from exc


@router.get("/entries/{entry_id}", response_model=EntryRead)
def read_entry(entry_id: str, vault: VaultService = Depends(get_vault_service)) -> dict:
    try:
        return vault.get_entry(entry_id)
    except Exception as exc:
        raise translate(exc) from exc


@router.get("/entries/{entry_id}/password", response_model=EntryPassword)
def reveal_password(entry_id: str, vault: VaultService = Depends(get_vault_service)) -> dict:
    try:
        return {"password": vault.get_password(entry_id)}
    except Exception as exc:
        raise translate(exc) from exc


@router.patch("/entries/{entry_id}", response_model=EntryRead)
def update_entry(entry_id: str, payload: EntryUpdate, vault: VaultService = Depends(get_vault_service)) -> dict:
    try:
        return vault.update_entry(entry_id, payload.model_dump(exclude_unset=True))
    except Exception as exc:
        raise translate(exc) from exc


@router.delete("/entries/{entry_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_entry(entry_id: str, vault: VaultService = Depends(get_vault_service)) -> Response:
    try:
        vault.delete_entry(entry_id)
    except Exception as exc:
        raise translate(exc) from exc
    return Response(status_code=status.HTTP_204_NO_CONTENT)
