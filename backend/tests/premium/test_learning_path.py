import json
from unittest.mock import AsyncMock, MagicMock, patch

import openai
import pytest

from app.db.models import QuizSubmission, StudentProgress

ALL_CHAPTERS = [
    {"id": f"ch-{i:03d}", "title": f"Chapter {i}", "order": i, "tier": "free" if i <= 5 else "premium"}
    for i in range(1, 11)
]

PATH_URL = "/premium/learning-path/premium-user/recommend"


def _path_response(recs):
    resp = MagicMock()
    resp.choices = [MagicMock()]
    resp.choices[0].message.content = json.dumps({"recommendations": recs})
    resp.usage = MagicMock()
    resp.usage.prompt_tokens = 200
    resp.usage.completion_tokens = 150
    return resp


async def _seed_progress(test_db, user_id: str, chapter_ids: list[str], scores: dict[str, int] = None):
    engine, TestSession = test_db
    async with TestSession() as db:
        for chapter_id in chapter_ids:
            db.add(StudentProgress(user_id=user_id, chapter_id=chapter_id))
        if scores:
            for quiz_id, score in scores.items():
                db.add(QuizSubmission(quiz_id=quiz_id, user_id=user_id, answers="[]", score=score))
        await db.commit()


async def test_recommend_with_completed_chapters(premium_client, mock_llm, test_db):
    mock_client, _, path_resp = mock_llm
    recs = [
        {"chapter_id": "ch-004", "chapter_title": "Chapter 4", "rationale": "Next step"},
        {"chapter_id": "ch-005", "chapter_title": "Chapter 5", "rationale": "Builds on ch-003"},
        {"chapter_id": "ch-006", "chapter_title": "Chapter 6", "rationale": "Premium content"},
    ]
    mock_client.chat.completions.create = AsyncMock(return_value=_path_response(recs))

    await _seed_progress(test_db, "premium-user", ["ch-001", "ch-002", "ch-003"])

    with patch("app.services.r2_service.list_chapters", return_value=ALL_CHAPTERS):
        r = await premium_client.get(PATH_URL)

    assert r.status_code == 200
    body = r.json()
    assert 3 <= len(body["recommendations"]) <= 5
    for rec in body["recommendations"]:
        assert "chapter_id" in rec
        assert "chapter_title" in rec
        assert "rationale" in rec


async def test_recommend_all_chapters_completed(premium_client, mock_llm, test_db):
    mock_client, _, path_resp = mock_llm
    recs = [
        {"chapter_id": "ch-001", "chapter_title": "Chapter 1", "rationale": "Review — low score"},
        {"chapter_id": "ch-002", "chapter_title": "Chapter 2", "rationale": "Review — lowest score"},
        {"chapter_id": "ch-003", "chapter_title": "Chapter 3", "rationale": "Review"},
    ]
    mock_client.chat.completions.create = AsyncMock(return_value=_path_response(recs))

    all_ids = [f"ch-{i:03d}" for i in range(1, 11)]
    scores = {f"quiz-{i:03d}": 40 + i * 5 for i in range(1, 11)}
    await _seed_progress(test_db, "premium-user", all_ids, scores)

    with patch("app.services.r2_service.list_chapters", return_value=ALL_CHAPTERS):
        r = await premium_client.get(PATH_URL)

    assert r.status_code == 200
    assert len(r.json()["recommendations"]) >= 3


async def test_recommend_no_prior_activity(premium_client, mock_llm, test_db):
    mock_client, _, path_resp = mock_llm
    recs = [
        {"chapter_id": "ch-001", "chapter_title": "Chapter 1", "rationale": "Start here"},
        {"chapter_id": "ch-002", "chapter_title": "Chapter 2", "rationale": "Next step"},
        {"chapter_id": "ch-003", "chapter_title": "Chapter 3", "rationale": "Foundation"},
    ]
    mock_client.chat.completions.create = AsyncMock(return_value=_path_response(recs))

    with patch("app.services.r2_service.list_chapters", return_value=ALL_CHAPTERS):
        r = await premium_client.get(PATH_URL)

    assert r.status_code == 200
    assert len(r.json()["recommendations"]) >= 3


async def test_recommend_free_user_gets_403(free_client, mock_llm):
    mock_client, _, _ = mock_llm

    with patch("app.services.r2_service.list_chapters", return_value=ALL_CHAPTERS):
        r = await free_client.get("/premium/learning-path/free-user/recommend")

    assert r.status_code == 403
    mock_client.chat.completions.create.assert_not_called()


async def test_recommend_llm_unavailable(premium_client, mock_llm, test_db):
    mock_client, _, _ = mock_llm
    mock_client.chat.completions.create = AsyncMock(
        side_effect=openai.APIError("LLM down", request=MagicMock(), body=None)
    )

    with patch("app.services.r2_service.list_chapters", return_value=ALL_CHAPTERS):
        r = await premium_client.get(PATH_URL)

    assert r.status_code == 503
    assert r.json()["detail"]["error"] == "llm_unavailable"
