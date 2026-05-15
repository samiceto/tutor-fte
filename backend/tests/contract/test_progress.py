"""Contract tests for /progress endpoints."""
import pytest
import httpx

BASE = "http://localhost:8000"
HEADERS = {"X-API-Key": "course-companion-secret-2026"}
TEST_USER = "pytest-progress-user"


@pytest.mark.asyncio
async def test_get_progress_shape():
    async with httpx.AsyncClient(timeout=30) as c:
        r = await c.get(f"{BASE}/progress/{TEST_USER}", headers=HEADERS)
    assert r.status_code == 200
    body = r.json()
    assert body["user_id"] == TEST_USER
    assert "completed_chapters" in body
    assert "quiz_scores" in body
    assert "streak_days" in body
    assert "total_chapters" in body
    assert body["total_chapters"] == 10


@pytest.mark.asyncio
async def test_update_progress_marks_complete():
    async with httpx.AsyncClient(timeout=30) as c:
        r = await c.put(
            f"{BASE}/progress/{TEST_USER}",
            headers=HEADERS,
            json={"chapter_id": "ch-002"},
        )
    assert r.status_code == 200
    body = r.json()
    assert "ch-002" in body["completed_chapters"]


@pytest.mark.asyncio
async def test_update_progress_idempotent():
    async with httpx.AsyncClient(timeout=30) as c:
        await c.put(
            f"{BASE}/progress/{TEST_USER}",
            headers=HEADERS,
            json={"chapter_id": "ch-003"},
        )
        r = await c.put(
            f"{BASE}/progress/{TEST_USER}",
            headers=HEADERS,
            json={"chapter_id": "ch-003"},
        )
    body = r.json()
    assert body["completed_chapters"].count("ch-003") == 1


@pytest.mark.asyncio
async def test_update_progress_unknown_chapter():
    async with httpx.AsyncClient(timeout=30) as c:
        r = await c.put(
            f"{BASE}/progress/{TEST_USER}",
            headers=HEADERS,
            json={"chapter_id": "ch-999"},
        )
    assert r.status_code == 422
