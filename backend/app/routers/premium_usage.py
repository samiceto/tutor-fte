from fastapi import APIRouter, Header, HTTPException, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.db.database import get_db
from app.db.models import HybridUsage, User
from app.models.premium import UsageRecord, UsageResponse

router = APIRouter()


@router.get("/{user_id}", response_model=UsageResponse)
async def get_usage(
    user_id: str,
    x_user_id: str = Header(...),
    db: AsyncSession = Depends(get_db),
):
    if x_user_id != user_id and x_user_id != settings.admin_user_id:
        raise HTTPException(status_code=403, detail={"error": "access_denied"})

    result = await db.execute(select(User).where(User.user_id == user_id))
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail=f"User {user_id} not found.")

    rows = await db.execute(
        select(HybridUsage)
        .where(HybridUsage.user_id == user_id)
        .order_by(HybridUsage.created_at)
    )
    records = rows.scalars().all()
    total = sum(r.estimated_cost_usd for r in records)

    return UsageResponse(
        user_id=user_id,
        total_cost_usd=total,
        records=[
            UsageRecord(
                id=r.id,
                feature=r.feature,
                prompt_tokens=r.prompt_tokens,
                completion_tokens=r.completion_tokens,
                estimated_cost_usd=r.estimated_cost_usd,
                created_at=r.created_at,
            )
            for r in records
        ],
    )
