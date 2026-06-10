import json
from datetime import date, datetime, timedelta

from sqlalchemy import func, select
from sqlalchemy.dialects.sqlite import insert
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import QuizSubmission, StudentProgress, User


async def upsert_user(db: AsyncSession, user_id: str, tier: str = "free") -> None:
    stmt = insert(User).values(user_id=user_id, tier=tier)
    stmt = stmt.on_conflict_do_nothing(index_elements=["user_id"])
    await db.execute(stmt)
    await db.commit()


async def get_user_status(db: AsyncSession, user_id: str) -> tuple[str, datetime | None, bool]:
    """Effective (tier, premium_until, premium_used). Auto-reverts expired timed premium to free.

    premium_until is NULL for permanent/admin-granted premium (never expires) and a
    timestamp for demo timed premium (reverts to free once it passes). premium_used stays
    True after the one-time trial is consumed, so the user can never upgrade again.
    """
    result = await db.execute(select(User).where(User.user_id == user_id))
    user = result.scalar_one_or_none()
    if user is None:
        return "free", None, False
    if (
        user.tier == "premium"
        and user.premium_until is not None
        and user.premium_until <= datetime.utcnow()
    ):
        user.tier = "free"
        user.premium_until = None
        await db.commit()
        return "free", None, bool(user.premium_used)
    return user.tier, user.premium_until, bool(user.premium_used)


async def get_user_tier(db: AsyncSession, user_id: str) -> str:
    tier, _, _ = await get_user_status(db, user_id)
    return tier


async def grant_timed_premium(db: AsyncSession, user_id: str, minutes: int) -> datetime | None:
    """Grant the one-time demo premium for `minutes`.

    Returns the expiry timestamp, or None if this user has already used their trial.
    """
    await upsert_user(db, user_id)
    result = await db.execute(select(User).where(User.user_id == user_id))
    user = result.scalar_one()
    if user.premium_used:
        return None
    premium_until = datetime.utcnow() + timedelta(minutes=minutes)
    user.tier = "premium"
    user.premium_until = premium_until
    user.premium_used = True
    await db.commit()
    return premium_until


async def mark_chapter_complete(db: AsyncSession, user_id: str, chapter_id: str) -> None:
    stmt = insert(StudentProgress).values(user_id=user_id, chapter_id=chapter_id)
    stmt = stmt.on_conflict_do_nothing(index_elements=["user_id", "chapter_id"])
    await db.execute(stmt)
    await db.commit()


async def get_completed_chapters(db: AsyncSession, user_id: str) -> list[str]:
    result = await db.execute(
        select(StudentProgress.chapter_id).where(StudentProgress.user_id == user_id)
    )
    return [row[0] for row in result.fetchall()]


async def save_submission(
    db: AsyncSession, quiz_id: str, user_id: str, answers: list[str], score: int
) -> None:
    db.add(QuizSubmission(
        quiz_id=quiz_id,
        user_id=user_id,
        answers=json.dumps(answers),
        score=score,
    ))
    await db.commit()


async def get_best_score(db: AsyncSession, user_id: str, quiz_id: str) -> int | None:
    result = await db.execute(
        select(func.max(QuizSubmission.score)).where(
            QuizSubmission.user_id == user_id,
            QuizSubmission.quiz_id == quiz_id,
        )
    )
    return result.scalar_one_or_none()


async def get_quiz_scores(db: AsyncSession, user_id: str) -> dict[str, int]:
    result = await db.execute(
        select(QuizSubmission.quiz_id, func.max(QuizSubmission.score))
        .where(QuizSubmission.user_id == user_id)
        .group_by(QuizSubmission.quiz_id)
    )
    return {row[0]: row[1] for row in result.fetchall()}


async def compute_streak(db: AsyncSession, user_id: str) -> int:
    result = await db.execute(
        select(func.date(StudentProgress.completed_at))
        .where(StudentProgress.user_id == user_id)
        .distinct()
        .order_by(func.date(StudentProgress.completed_at).desc())
    )
    days = [row[0] for row in result.fetchall()]
    if not days:
        return 0

    streak = 0
    today = date.today()
    for i, d in enumerate(days):
        day = date.fromisoformat(d) if isinstance(d, str) else d
        expected = today - timedelta(days=i)
        if day == expected:
            streak += 1
        else:
            break
    return streak
