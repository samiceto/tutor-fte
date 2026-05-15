import pytest
import httpx

BASE = "http://localhost:8000"
TIMEOUT = 30.0


@pytest.fixture
def api_headers():
    return {"X-API-Key": "course-companion-secret-2026", "X-User-Id": "pytest-user"}


@pytest.fixture
async def client():
    async with httpx.AsyncClient(base_url=BASE, timeout=TIMEOUT) as c:
        yield c
