from fastapi import APIRouter, Depends, HTTPException, Query

from app.core.config import settings
from app.db.database import get_db
from app.main import verify_api_key
from app.models.access import AccessCheckResult
from app.services import db_service, r2_service

router = APIRouter()


@router.get("/check", response_model=AccessCheckResult)
async def check_access(
    chapter_id: str = Query(...),
    user_id: str = Query(...),
    db=Depends(get_db),
    _: str = Depends(verify_api_key),
):
    try:
        chapter = r2_service.get_chapter(chapter_id)
    except HTTPException:
        raise HTTPException(status_code=404, detail=f"Chapter not found: {chapter_id}")

    await db_service.upsert_user(db, user_id)
    tier = await db_service.get_user_tier(db, user_id)

    if chapter["tier"] == "premium" and tier == "free":
        return AccessCheckResult(
            access="denied",
            user_id=user_id,
            chapter_id=chapter_id,
            tier=tier,
            reason="Premium content — upgrade to access chapters 6–10",
        )

    return AccessCheckResult(
        access="granted",
        user_id=user_id,
        chapter_id=chapter_id,
        tier=tier,
    )
