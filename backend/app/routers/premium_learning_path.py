from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import get_db
from app.db.models import QuizSubmission, StudentProgress
from app.models.premium import ChapterRecommendation, LearningPathResponse
from app.services import llm_service, r2_service

router = APIRouter()


@router.get("/{user_id}/recommend", response_model=LearningPathResponse)
async def recommend(
    user_id: str,
    auth_user_id: str = Depends(llm_service.require_premium),
    db: AsyncSession = Depends(get_db),
):
    if user_id != auth_user_id:
        raise HTTPException(status_code=403, detail={"error": "access_denied"})

    # Completed chapter IDs
    prog_result = await db.execute(
        select(StudentProgress.chapter_id).where(StudentProgress.user_id == user_id)
    )
    completed_ids = {row[0] for row in prog_result.fetchall()}

    # Best quiz score per quiz (map quiz-NNN → ch-NNN)
    score_result = await db.execute(
        select(QuizSubmission.quiz_id, func.max(QuizSubmission.score))
        .where(QuizSubmission.user_id == user_id)
        .group_by(QuizSubmission.quiz_id)
    )
    quiz_scores = {row[0]: row[1] for row in score_result.fetchall()}

    all_chapters = r2_service.list_chapters()

    completed_chapters = [
        {
            "id": ch["id"],
            "title": ch["title"],
            "score": quiz_scores.get(f"quiz-{ch['id'].split('-')[1]}", None),
        }
        for ch in all_chapters if ch["id"] in completed_ids
    ]
    available_chapters = [
        {"id": ch["id"], "title": ch["title"]}
        for ch in all_chapters if ch["id"] not in completed_ids
    ]

    result = await llm_service.recommend_learning_path(
        user_id=user_id,
        completed_chapters=completed_chapters,
        available_chapters=available_chapters,
        db=db,
    )

    return LearningPathResponse(
        user_id=user_id,
        recommendations=[
            ChapterRecommendation(**rec) for rec in result["recommendations"]
        ],
        estimated_cost_usd=result["estimated_cost_usd"],
    )
