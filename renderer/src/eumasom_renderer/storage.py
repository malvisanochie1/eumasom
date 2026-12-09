"""Thin wrapper over any S3-compatible bucket (Backblaze B2 in production)."""

import json
from typing import Any

import boto3
from botocore.config import Config as BotoConfig

from .config import Config


class Storage:
    def __init__(self, config: Config) -> None:
        self._bucket = config.bucket
        self._client = boto3.client(
            "s3",
            endpoint_url=config.storage_endpoint,
            aws_access_key_id=config.access_key_id,
            aws_secret_access_key=config.secret_access_key,
            region_name=config.storage_region,
            config=BotoConfig(
                retries={"max_attempts": 4, "mode": "standard"},
                s3={"addressing_style": "path"},
                signature_version="s3v4",
            ),
        )

    def list_keys(self, prefix: str) -> list[tuple[str, float]]:
        """Keys under a prefix with their upload time, oldest first."""
        keys: list[tuple[str, float]] = []
        paginator = self._client.get_paginator("list_objects_v2")
        for page in paginator.paginate(Bucket=self._bucket, Prefix=prefix):
            for item in page.get("Contents", []):
                keys.append((item["Key"], item["LastModified"].timestamp()))
        return sorted(keys, key=lambda entry: entry[1])

    def get_bytes(self, key: str) -> bytes:
        return self._client.get_object(Bucket=self._bucket, Key=key)["Body"].read()

    def get_json(self, key: str) -> Any:
        return json.loads(self.get_bytes(key))

    def get_json_or(self, key: str, default: Any) -> Any:
        try:
            return self.get_json(key)
        except self._client.exceptions.NoSuchKey:
            return default

    def put_bytes(self, key: str, body: bytes, content_type: str) -> None:
        self._client.put_object(
            Bucket=self._bucket,
            Key=key,
            Body=body,
            ContentType=content_type,
            CacheControl="public, max-age=86400",
        )

    def put_json(self, key: str, value: Any) -> None:
        self._client.put_object(
            Bucket=self._bucket,
            Key=key,
            Body=json.dumps(value, ensure_ascii=False).encode(),
            ContentType="application/json",
            CacheControl="no-store",
        )

    def delete_prefix(self, prefix: str) -> None:
        keys = [key for key, _ in self.list_keys(prefix)]
        for start in range(0, len(keys), 1000):
            batch = [{"Key": key} for key in keys[start : start + 1000]]
            self._client.delete_objects(Bucket=self._bucket, Delete={"Objects": batch})

    def delete(self, key: str) -> None:
        self._client.delete_object(Bucket=self._bucket, Key=key)
