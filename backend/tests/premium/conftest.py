import json
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine

from app.db.database import get_db
from app.db.models import Base, User
from app.main import app

TEST_DB_URL = "sqlite+aiosqlite:///:memory:"

_DEFAULT_GRADE = {
    "score": 85,
    "correct_elements": ["Container uses Linux namespaces", "cgroups limit resources"],
    "missing_elements": ["Did not mention overlay filesystem"],
    "explanation": "Good answer covering the main isolation mechanisms.",
}

_DEFAULT_PATH = {
    "recommendations": [
        {"chapter_id": "ch-002", "chapter_title": "Docker Fundamentals", "rationale": "Natural next step"},
        {"chapter_id": "ch-003", "chapter_title": "Kubernetes Basics", "rationale": "Builds on containers"},
        {"chapter_id": "ch-004", "chapter_title": "Pods and Deployments", "rationale": "Core Kubernetes"},
    ]
}


@pytest_asyncio.fixture
async def test_db():
    engine = create_async_engine(TEST_DB_URL, echo=False)
    TestSession = async_sessionmaker(engine, expire_on_commit=False)

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with TestSession() as db:
        db.add(User(user_id="premium-user", tier="premium"))
        db.add(User(user_id="free-user", tier="free"))
        db.add(User(user_id="admin-user", tier="free"))
        await db.commit()

    yield engine, TestSession

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
    await engine.dispose()


@pytest_asyncio.fixture
async def premium_client(test_db):
    engine, TestSession = test_db

    async def override_get_db():
        async with TestSession() as session:
            yield session

    app.dependency_overrides[get_db] = override_get_db
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        client.headers.update({"X-User-Id": "premium-user"})
        yield client
    app.dependency_overrides.pop(get_db, None)


@pytest_asyncio.fixture
async def free_client(test_db):
    engine, TestSession = test_db

    async def override_get_db():
        async with TestSession() as session:
            yield session

    app.dependency_overrides[get_db] = override_get_db
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        client.headers.update({"X-User-Id": "free-user"})
        yield client
    app.dependency_overrides.pop(get_db, None)


@pytest_asyncio.fixture
async def admin_client(test_db):
    engine, TestSession = test_db

    async def override_get_db():
        async with TestSession() as session:
            yield session

    app.dependency_overrides[get_db] = override_get_db
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        client.headers.update({"X-User-Id": "admin-user"})
        yield client
    app.dependency_overrides.pop(get_db, None)


@pytest.fixture
def mock_llm():
    mock_client = AsyncMock()

    grade_resp = MagicMock()
    grade_resp.choices = [MagicMock()]
    grade_resp.choices[0].message.content = json.dumps(_DEFAULT_GRADE)
    grade_resp.usage = MagicMock()
    grade_resp.usage.prompt_tokens = 150
    grade_resp.usage.completion_tokens = 100

    path_resp = MagicMock()
    path_resp.choices = [MagicMock()]
    path_resp.choices[0].message.content = json.dumps(_DEFAULT_PATH)
    path_resp.usage = MagicMock()
    path_resp.usage.prompt_tokens = 200
    path_resp.usage.completion_tokens = 150

    mock_client.chat.completions.create = AsyncMock(return_value=grade_resp)

    with patch("app.services.llm_service.get_openai_client", return_value=mock_client):
        yield mock_client, grade_resp, path_resp
