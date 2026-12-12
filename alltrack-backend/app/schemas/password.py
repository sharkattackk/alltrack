from datetime import datetime

from pydantic import BaseModel, Field


class VaultStatus(BaseModel):
    initialized: bool
    locked: bool
    storage: str  # "s3" or "local"
    pending_upload: bool
    last_synced_at: datetime | None
    auto_lock_minutes: int
    entry_count: int | None = None


class MasterPassword(BaseModel):
    master_password: str = Field(min_length=1)


class EntryBase(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    username: str | None = None
    email: str | None = None
    url: str | None = None
    notes: str | None = None
    subscription_id: int | None = None


class EntryCreate(EntryBase):
    password: str = Field(min_length=1)


class EntryUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    username: str | None = None
    email: str | None = None
    url: str | None = None
    notes: str | None = None
    subscription_id: int | None = None
    password: str | None = Field(default=None, min_length=1)


class EntryRead(EntryBase):
    id: str
    updated_at: datetime | None


class EntryPassword(BaseModel):
    password: str
