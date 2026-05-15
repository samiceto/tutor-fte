from fastapi import APIRouter, Depends, HTTPException

from app.core.config import settings
from app.db.database import get_db
from app.main import verify_api_key
from app.models.progress import ProgressUpdateRequest, StudentProgress
from app.services import db_service, r2_service

router = APIRouter()


async def _build_progress(db, user_id: str) -> StudentProgress:
    completed = await db_service.get_completed_chapters(db, user_id)
    scores = await db_service.get_quiz_scores(db, user_id)
    streak = await db_service.compute_streak(db, user_id)
    total = len(r2_service.list_chapters())

    last_active = None
    if completed:
        from sqlalchemy import select, func
        from app.db.models import StudentProgress as SPModel
        result = await db.execute(
            select(func.max(SPModel.completed_at)).where(SPModel.user_id == user_id)
        )
        val = result.scalar_one_or_none()
        if val:
            last_active = val.date() if hasattr(val, "date") else None

    return StudentProgress(
        user_id=user_id,
        completed_chapters=completed,
        quiz_scores=scores,
        streak_days=streak,
        last_active_date=last_active,
        total_chapters=total,
    )


@router.get("/{user_id}", response_model=StudentProgress)
async def get_progress(
    user_id: str,
    db=Depends(get_db),
    _: str = Depends(verify_api_key),
):
    await db_service.upsert_user(db, user_id)
    return await _build_progress(db, user_id)


@router.put("/{user_id}", response_model=StudentProgress)
async def update_progress(
    user_id: str,
    body: ProgressUpdateRequest,
    db=Depends(get_db),
    _: str = Depends(verify_api_key),
):
    try:
        r2_service.get_chapter(body.chapter_id)
    except Exception:
        raise HTTPException(status_code=422, detail=f"Unknown chapter: {body.chapter_id}")

    await db_service.upsert_user(db, user_id)
    await db_service.mark_chapter_complete(db, user_id, body.chapter_id)
    return await _build_progress(db, user_id)
