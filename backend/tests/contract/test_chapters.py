"""Contract tests for /chapters endpoints."""
import pytest
import httpx

BASE = "http://localhost:8000"
HEADERS = {"X-API-Key": "course-companion-secret-2026", "X-User-Id": "pytest-user"}


@pytest.mark.asyncio
async def test_list_chapters_returns_ten():
    async with httpx.AsyncClient(timeout=30) as c:
        r = await c.get(f"{BASE}/chapters", headers=HEADERS)
    assert r.status_code == 200
    body = r.json()
    assert "chapters" in body
    chapters = body["chapters"]
    assert len(chapters) == 10


@pytest.mark.asyncio
async def test_list_chapters_tier_split():
    async with httpx.AsyncClient(timeout=30) as c:
        r = await c.get(f"{BASE}/chapters", headers=HEADERS)
    chapters = r.json()["chapters"]
    free = [c for c in chapters if c["tier"] == "free"]
    premium = [c for c in chapters if c["tier"] == "premium"]
    assert len(free) == 5
    assert len(premium) == 5


@pytest.mark.asyncio
async def test_get_chapter_shape():
    async with httpx.AsyncClient(timeout=30) as c:
        r = await c.get(f"{BASE}/chapters/ch-001", headers=HEADERS)
    assert r.status_code == 200
    body = r.json()
    assert body["id"] == "ch-001"
    assert body["tier"] == "free"
    assert "content" in body
    assert "answer_key" not in body


@pytest.mark.asyncio
async def test_get_chapter_not_found():
    async with httpx.AsyncClient(timeout=30) as c:
        r = await c.get(f"{BASE}/chapters/ch-999", headers=HEADERS)
    assert r.status_code == 404


@pytest.mark.asyncio
async def test_chapter_navigation_next():
    async with httpx.AsyncClient(timeout=30) as c:
        r = await c.get(f"{BASE}/chapters/ch-001/next", headers=HEADERS)
    assert r.status_code == 200
    assert r.json()["id"] == "ch-002"


@pytest.mark.asyncio
async def test_chapter_navigation_previous_first_is_404():
    async with httpx.AsyncClient(timeout=30) as c:
        r = await c.get(f"{BASE}/chapters/ch-001/previous", headers=HEADERS)
    assert r.status_code == 404


@pytest.mark.asyncio
async def test_chapter_navigation_last_next_is_complete():
    async with httpx.AsyncClient(timeout=30) as c:
        r = await c.get(f"{BASE}/chapters/ch-010/next", headers=HEADERS)
    assert r.status_code == 200
    assert r.json().get("message") == "course_complete"


@pytest.mark.asyncio
async def test_missing_api_key_returns_401():
    async with httpx.AsyncClient(timeout=30) as c:
        r = await c.get(f"{BASE}/chapters", headers={"X-User-Id": "pytest-user"})
    assert r.status_code == 401
