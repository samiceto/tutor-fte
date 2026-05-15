"""Contract tests for /quizzes endpoints."""
import pytest
import httpx

BASE = "http://localhost:8000"
HEADERS = {"X-API-Key": "course-companion-secret-2026", "X-User-Id": "pytest-user"}


@pytest.mark.asyncio
async def test_get_quiz_shape():
    async with httpx.AsyncClient(timeout=30) as c:
        r = await c.get(f"{BASE}/quizzes/ch-001", headers=HEADERS)
    assert r.status_code == 200
    body = r.json()
    assert body["id"] == "quiz-001"
    assert body["chapter_id"] == "ch-001"
    assert len(body["questions"]) == 5
    assert "answer_key" not in body


@pytest.mark.asyncio
async def test_get_quiz_question_shape():
    async with httpx.AsyncClient(timeout=30) as c:
        r = await c.get(f"{BASE}/quizzes/ch-001", headers=HEADERS)
    q = r.json()["questions"][0]
    assert "text" in q
    assert "options" in q
    assert "answer_key" not in q


@pytest.mark.asyncio
async def test_submit_quiz_returns_score():
    async with httpx.AsyncClient(timeout=30) as c:
        r = await c.post(
            f"{BASE}/quizzes/quiz-001/submit",
            headers=HEADERS,
            json={"user_id": "pytest-user", "answers": ["A", "B", "C", "A", "B"]},
        )
    assert r.status_code == 200
    body = r.json()
    assert "score" in body
    assert "passed" in body
    assert "correct_answers" in body
    assert 0 <= body["score"] <= 100
    assert "answer_key" not in body


@pytest.mark.asyncio
async def test_submit_quiz_wrong_answer_count():
    async with httpx.AsyncClient(timeout=30) as c:
        r = await c.post(
            f"{BASE}/quizzes/quiz-001/submit",
            headers=HEADERS,
            json={"user_id": "pytest-user", "answers": ["A"]},
        )
    assert r.status_code == 422


@pytest.mark.asyncio
async def test_get_quiz_not_found():
    async with httpx.AsyncClient(timeout=30) as c:
        r = await c.get(f"{BASE}/quizzes/ch-999", headers=HEADERS)
    assert r.status_code == 404
