import json
from unittest.mock import AsyncMock, MagicMock, patch

import openai
import pytest


QUIZ_001 = {
    "id": "quiz-001",
    "chapter_id": "ch-001",
    "passing_score": 70,
    "questions": [
        {
            "index": 0,
            "text": "Explain why containers are isolated from each other.",
            "options": ["A: Full OS copy", "B: Namespaces and cgroups", "C: VM isolation", "D: Hardware"],
        }
    ],
    "answer_key": ["B"],
}

GRADE_URL = "/premium/assessments/quiz-001/grade"
VALID_BODY = {"question_index": 0, "answer_text": "Containers use Linux namespaces and cgroups."}


def _make_grade_response(score: int):
    resp = MagicMock()
    resp.choices = [MagicMock()]
    resp.choices[0].message.content = json.dumps({
        "score": score,
        "correct_elements": ["namespaces", "cgroups"] if score >= 40 else [],
        "missing_elements": [] if score >= 80 else ["overlay filesystem"],
        "explanation": "Test explanation.",
    })
    resp.usage = MagicMock()
    resp.usage.prompt_tokens = 150
    resp.usage.completion_tokens = 100
    return resp


async def test_grade_correct_answer(premium_client, mock_llm):
    mock_client, grade_resp, _ = mock_llm
    grade_resp.choices[0].message.content = json.dumps({
        "score": 90,
        "correct_elements": ["namespaces", "cgroups"],
        "missing_elements": [],
        "explanation": "Excellent answer.",
    })

    with patch("app.services.r2_service.get_quiz_by_id", return_value=QUIZ_001):
        r = await premium_client.post(GRADE_URL, json=VALID_BODY)

    assert r.status_code == 200
    body = r.json()
    assert body["score"] >= 80
    assert len(body["correct_elements"]) > 0
    assert body["quiz_id"] == "quiz-001"
    assert body["question_index"] == 0


async def test_grade_partial_answer(premium_client, mock_llm):
    mock_client, grade_resp, _ = mock_llm
    grade_resp.choices[0].message.content = json.dumps({
        "score": 60,
        "correct_elements": ["namespaces"],
        "missing_elements": ["cgroups", "overlay filesystem"],
        "explanation": "Partially correct.",
    })

    with patch("app.services.r2_service.get_quiz_by_id", return_value=QUIZ_001):
        r = await premium_client.post(GRADE_URL, json=VALID_BODY)

    assert r.status_code == 200
    assert 40 <= r.json()["score"] <= 79


async def test_grade_wrong_answer(premium_client, mock_llm):
    mock_client, grade_resp, _ = mock_llm
    grade_resp.choices[0].message.content = json.dumps({
        "score": 10,
        "correct_elements": [],
        "missing_elements": ["namespaces", "cgroups", "overlay filesystem"],
        "explanation": "Answer misses the key concepts.",
    })

    with patch("app.services.r2_service.get_quiz_by_id", return_value=QUIZ_001):
        r = await premium_client.post(GRADE_URL, json={"question_index": 0, "answer_text": "Containers run on separate hardware."})

    assert r.status_code == 200
    assert r.json()["score"] < 40


async def test_grade_free_user_gets_403(free_client, mock_llm):
    mock_client, _, _ = mock_llm

    with patch("app.services.r2_service.get_quiz_by_id", return_value=QUIZ_001):
        r = await free_client.post(GRADE_URL, json=VALID_BODY)

    assert r.status_code == 403
    assert r.json()["detail"]["error"] == "premium_required"
    mock_client.chat.completions.create.assert_not_called()


async def test_grade_empty_answer_422(premium_client, mock_llm):
    with patch("app.services.r2_service.get_quiz_by_id", return_value=QUIZ_001):
        r = await premium_client.post(GRADE_URL, json={"question_index": 0, "answer_text": ""})
    assert r.status_code == 422


async def test_grade_answer_too_long_422(premium_client, mock_llm):
    with patch("app.services.r2_service.get_quiz_by_id", return_value=QUIZ_001):
        r = await premium_client.post(GRADE_URL, json={"question_index": 0, "answer_text": "x" * 2001})
    assert r.status_code == 422


async def test_grade_quiz_not_found(premium_client, mock_llm):
    from fastapi import HTTPException

    with patch("app.services.r2_service.get_quiz_by_id", side_effect=HTTPException(status_code=404, detail="Not found: quizzes/quiz-999.json")):
        r = await premium_client.post("/premium/assessments/quiz-999/grade", json=VALID_BODY)

    assert r.status_code == 404


async def test_grade_llm_unavailable(premium_client, mock_llm):
    mock_client, _, _ = mock_llm
    mock_client.chat.completions.create = AsyncMock(
        side_effect=openai.APIError("LLM down", request=MagicMock(), body=None)
    )

    with patch("app.services.r2_service.get_quiz_by_id", return_value=QUIZ_001):
        r = await premium_client.post(GRADE_URL, json=VALID_BODY)

    assert r.status_code == 503
    assert r.json()["detail"]["error"] == "llm_unavailable"
