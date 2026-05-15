"""Upload chapters, quizzes, and search index to Cloudflare R2."""
import json
import os
import sys
from pathlib import Path

import boto3
from botocore.config import Config

sys.path.insert(0, str(Path(__file__).parent.parent))
from dotenv import load_dotenv

load_dotenv()

s3 = boto3.client(
    "s3",
    endpoint_url=os.environ["R2_ENDPOINT_URL"],
    aws_access_key_id=os.environ["R2_ACCESS_KEY_ID"],
    aws_secret_access_key=os.environ["R2_SECRET_ACCESS_KEY"],
    region_name="auto",
    config=Config(retries={"max_attempts": 3, "mode": "adaptive"}),
)
BUCKET = os.environ["R2_BUCKET_NAME"]
CONTENT = Path(__file__).parent.parent / "content"


def upload(key: str, data: dict) -> None:
    s3.put_object(
        Bucket=BUCKET,
        Key=key,
        Body=json.dumps(data, ensure_ascii=False),
        ContentType="application/json",
    )
    print(f"  ✅ {key}")


def chunk_chapter(chapter: dict) -> list[dict]:
    words = chapter["content"].split()
    size = 200
    sections = []
    for i in range(0, len(words), size):
        sections.append({
            "id": f"{chapter['id']}-s{i // size + 1}",
            "chapter_id": chapter["id"],
            "text": " ".join(words[i : i + size]),
        })
    return sections


def main() -> None:
    print("📦 Seeding chapters...")
    all_sections = []
    for path in sorted((CONTENT / "chapters").glob("*.json")):
        ch = json.loads(path.read_text())
        upload(f"chapters/{ch['id']}.json", ch)
        all_sections.extend(chunk_chapter(ch))

    print("\n📦 Seeding quizzes...")
    for path in sorted((CONTENT / "quizzes").glob("*.json")):
        quiz = json.loads(path.read_text())
        upload(f"quizzes/{quiz['id']}.json", quiz)

    print("\n📦 Building search index...")
    upload("embeddings/search-index.json", {"sections": all_sections})

    print(f"\n✅ Done — {len(all_sections)} search sections indexed.")


if __name__ == "__main__":
    main()
