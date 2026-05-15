"""Contract tests for /search endpoint."""
import pytest
import httpx

BASE = "http://localhost:8000"
HEADERS = {"X-API-Key": "course-companion-secret-2026", "X-User-Id": "pytest-user"}


@pytest.mark.asyncio
async def test_search_returns_sections():
    async with httpx.AsyncClient(timeout=30) as c:
        r = await c.get(f"{BASE}/search", headers=HEADERS, params={"q": "docker", "limit": 3})
    assert r.status_code == 200
    body = r.json()
    assert "sections" in body
    assert body["query"] == "docker"
    assert len(body["sections"]) <= 3


@pytest.mark.asyncio
async def test_search_section_shape():
    async with httpx.AsyncClient(timeout=30) as c:
        r = await c.get(f"{BASE}/search", headers=HEADERS, params={"q": "kubernetes"})
    sections = r.json()["sections"]
    assert len(sections) > 0
    s = sections[0]
    assert "id" in s
    assert "chapter_id" in s
    assert "text" in s
    assert "score" in s


@pytest.mark.asyncio
async def test_search_limit_respected():
    async with httpx.AsyncClient(timeout=30) as c:
        r = await c.get(f"{BASE}/search", headers=HEADERS, params={"q": "python", "limit": 1})
    assert len(r.json()["sections"]) <= 1


@pytest.mark.asyncio
async def test_search_empty_query_422():
    async with httpx.AsyncClient(timeout=30) as c:
        r = await c.get(f"{BASE}/search", headers=HEADERS, params={"q": ""})
    assert r.status_code == 422
