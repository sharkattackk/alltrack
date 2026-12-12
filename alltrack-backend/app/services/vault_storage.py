"""Durable storage for the vault file. Only S3 for now; local-only mode has no remote."""

import logging
from pathlib import Path

import boto3
from botocore.exceptions import BotoCoreError, ClientError

from app.config import Settings

logger = logging.getLogger("uvicorn.error")


class StorageError(Exception):
    """Raised when the remote copy could not be read or written."""


class S3VaultStorage:
    def __init__(self, settings: Settings) -> None:
        self.bucket = settings.vault_s3_bucket
        self.key = settings.vault_s3_key
        kwargs = {}
        if settings.aws_region:
            kwargs["region_name"] = settings.aws_region
        if settings.aws_access_key_id and settings.aws_secret_access_key:
            kwargs["aws_access_key_id"] = settings.aws_access_key_id
            kwargs["aws_secret_access_key"] = settings.aws_secret_access_key
        self._client = boto3.client("s3", **kwargs)

    @property
    def description(self) -> str:
        return f"s3://{self.bucket}/{self.key}"

    def exists(self) -> bool:
        try:
            self._client.head_object(Bucket=self.bucket, Key=self.key)
            return True
        except ClientError as exc:
            if exc.response.get("Error", {}).get("Code") in ("404", "NoSuchKey", "NotFound"):
                return False
            raise StorageError(str(exc)) from exc
        except BotoCoreError as exc:
            raise StorageError(str(exc)) from exc

    def download(self, destination: Path) -> bool:
        """Fetch the remote vault into `destination`. Returns False if there is no remote copy."""
        if not self.exists():
            return False
        destination.parent.mkdir(parents=True, exist_ok=True)
        temp = destination.with_suffix(destination.suffix + ".download")
        try:
            self._client.download_file(self.bucket, self.key, str(temp))
            temp.replace(destination)
            return True
        except (ClientError, BotoCoreError) as exc:
            temp.unlink(missing_ok=True)
            raise StorageError(str(exc)) from exc

    def upload(self, source: Path) -> None:
        try:
            self._client.upload_file(
                str(source),
                self.bucket,
                self.key,
                ExtraArgs={"ServerSideEncryption": "AES256", "ContentType": "application/octet-stream"},
            )
        except (ClientError, BotoCoreError) as exc:
            raise StorageError(str(exc)) from exc
