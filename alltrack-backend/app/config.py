"""Application settings, loaded from environment variables or a local .env file."""

from functools import lru_cache
from urllib.parse import quote_plus

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_prefix="ALLTRACK_",
        extra="ignore",
    )

    app_name: str = "alltrack"

    db_host: str = "127.0.0.1"
    db_port: int = 3306
    db_user: str = "root"
    db_password: str = ""
    db_name: str = "alltrack"

    cors_origins: list[str] = ["http://localhost:5173", "http://127.0.0.1:5173"]

    # Password vault (KeePass .kdbx file). Local path is the working copy; S3 is the durable copy.
    vault_path: str = "data/alltrack.kdbx"
    vault_auto_lock_minutes: int = 15
    vault_s3_bucket: str | None = None
    vault_s3_key: str = "alltrack.kdbx"
    aws_region: str | None = None
    aws_access_key_id: str | None = None
    aws_secret_access_key: str | None = None

    @property
    def vault_s3_enabled(self) -> bool:
        return bool(self.vault_s3_bucket)

    @property
    def database_url(self) -> str:
        password = quote_plus(self.db_password)
        return (
            f"mysql+pymysql://{self.db_user}:{password}"
            f"@{self.db_host}:{self.db_port}/{self.db_name}?charset=utf8mb4"
        )


@lru_cache
def get_settings() -> Settings:
    return Settings()
