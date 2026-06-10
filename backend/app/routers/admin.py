from datetime import datetime

from fastapi import APIRouter, Depends, Header, HTTPException

from app.core.config import settings
from app.db.database import get_db
from app.main import verify_api_key
from app.models.access import TierStatus, UpgradeResult
from app.services import db_service

router = APIRouter()


def _seconds_remaining(premium_until: datetime | None) -> int:
    if premium_until is None:
        return 0
    delta = (premium_until - datetime.utcnow()).total_seconds()
    return max(0, int(delta))


@router.post("/upgrade", response_model=UpgradeResult)
async def upgrade_to_premium(
    x_user_id: str = Header(...),
    db=Depends(get_db),
    _: str = Depends(verify_api_key),
):
    """One-time demo upgrade: grants premium for settings.demo_premium_minutes, then auto-reverts.

    Each user may upgrade only once — a used trial returns 409.
    """
    premium_until = await db_service.grant_timed_premium(
        db, x_user_id, settings.demo_premium_minutes
    )
    if premium_until is None:
        raise HTTPException(
            status_code=409,
            detail={
                "error": "premium_trial_used",
                "message": "Your one-time premium trial has already been used.",
            },
        )
    return UpgradeResult(
        user_id=x_user_id,
        tier="premium",
        premium_until=premium_until.isoformat() + "Z",
        seconds_remaining=_seconds_remaining(premium_until),
    )


@router.get("/status/{user_id}", response_model=TierStatus)
async def tier_status(
    user_id: str,
    db=Depends(get_db),
    _: str = Depends(verify_api_key),
):
    """Current effective tier + remaining premium seconds + whether the trial is still available."""
    tier, premium_until, premium_used = await db_service.get_user_status(db, user_id)
    return TierStatus(
        user_id=user_id,
        tier=tier,
        premium_until=(premium_until.isoformat() + "Z") if premium_until else None,
        seconds_remaining=_seconds_remaining(premium_until),
        premium_used=premium_used,
        can_upgrade=(tier != "premium" and not premium_used),
    )
