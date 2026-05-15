"""Contract tests for /access/check endpoint."""
import pytest
import httpx

BASE = "http://localhost:8000"
HEADERS = {"X-API-Key": "course-companion-secret-2026"}
TEST_USER = "pytest-access-user"


@pytest.mark.asyncio
async def test_free_chapter_granted():
    async with httpx.AsyncClient(timeout=30) as c:
        r = await c.get(
            f"{BASE}/access/check",
            headers=HEADERS,
            params={"chapter_id": "ch-001", "user_id": TEST_USER},
        )
    assert r.status_code == 200
    assert r.json()["access"] == "granted"


@pytest.mark.asyncio
async def test_premium_chapter_denied_for_free_user():
    async with httpx.AsyncClient(timeout=30) as c:
        r = await c.get(
            f"{BASE}/access/check",
            headers=HEADERS,
            params={"chapter_id": "ch-006", "user_id": TEST_USER},
        )
    assert r.status_code == 200
    body = r.json()
    assert body["access"] == "denied"
    assert body["tier"] == "free"
    assert "reason" in body


@pytest.mark.asyncio
async def test_access_check_unknown_chapter():
    async with httpx.AsyncClient(timeout=30) as c:
        r = await c.get(
            f"{BASE}/access/check",
            headers=HEADERS,
            params={"chapter_id": "ch-999", "user_id": TEST_USER},
        )
    assert r.status_code == 404
