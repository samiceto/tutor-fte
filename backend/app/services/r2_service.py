import json

import boto3
from botocore.config import Config
from botocore.exceptions import ClientError
from fastapi import HTTPException

from app.core.config import settings

_s3 = boto3.client(
    "s3",
    endpoint_url=settings.r2_endpoint_url,
    aws_access_key_id=settings.r2_access_key_id,
    aws_secret_access_key=settings.r2_secret_access_key,
    region_name="auto",
    config=Config(retries={"max_attempts": 3, "mode": "adaptive"}),
)


def _get_object(key: str) -> dict:
    try:
        resp = _s3.get_object(Bucket=settings.r2_bucket_name, Key=key)
        return json.loads(resp["Body"].read())
    except ClientError as e:
        code = e.response["Error"]["Code"]
        if code in ("NoSuchKey", "404"):
            raise HTTPException(status_code=404, detail=f"Not found: {key}")
        raise HTTPException(status_code=503, detail="Content storage unavailable")


def get_chapter(chapter_id: str) -> dict:
    return _get_object(f"chapters/{chapter_id}.json")


def get_quiz(chapter_id: str) -> dict:
    return _get_object(f"quizzes/quiz-{chapter_id.split('-')[1]}.json")


def list_chapters() -> list[dict]:
    try:
        resp = _s3.list_objects_v2(Bucket=settings.r2_bucket_name, Prefix="chapters/")
        keys = [obj["Key"] for obj in resp.get("Contents", [])]
        chapters = [_get_object(k) for k in sorted(keys)]
        return sorted(chapters, key=lambda c: c["order"])
    except ClientError:
        raise HTTPException(status_code=503, detail="Content storage unavailable")


def get_quiz_by_id(quiz_id: str) -> dict:
    return _get_object(f"quizzes/{quiz_id}.json")


def get_search_index() -> dict:
    return _get_object("embeddings/search-index.json")
