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


async def get_user_tier(db: AsyncSession, user_id: str) -> str:
    result = await db.execute(select(User.tier).where(User.user_id == user_id))
    row = result.scalar_one_or_none()
    return row or "free"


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
