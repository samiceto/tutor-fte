import json

import openai
from fastapi import Depends, Header, HTTPException
from openai import AsyncOpenAI
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.db.database import get_db
from app.db.models import HybridUsage, User

OPENAI_INPUT_PRICE_PER_TOKEN = 0.00000015   # $0.15 / 1M input tokens
OPENAI_OUTPUT_PRICE_PER_TOKEN = 0.00000060  # $0.60 / 1M output tokens

_client: AsyncOpenAI | None = None


def get_openai_client() -> AsyncOpenAI:
    global _client
    if _client is None:
        _client = AsyncOpenAI(api_key=settings.openai_api_key)
    return _client


def calc_cost(prompt_tokens: int, completion_tokens: int) -> float:
    return (
        prompt_tokens * OPENAI_INPUT_PRICE_PER_TOKEN
        + completion_tokens * OPENAI_OUTPUT_PRICE_PER_TOKEN
    )


async def write_usage_record(
    db: AsyncSession,
    user_id: str,
    feature: str,
    prompt_tokens: int,
    completion_tokens: int,
    cost: float,
) -> HybridUsage:
    record = HybridUsage(
        user_id=user_id,
        feature=feature,
        prompt_tokens=prompt_tokens,
        completion_tokens=completion_tokens,
        estimated_cost_usd=cost,
    )
    db.add(record)
    await db.commit()
    await db.refresh(record)
    return record


async def require_premium(
    x_user_id: str = Header(...),
    db: AsyncSession = Depends(get_db),
) -> str:
    result = await db.execute(select(User).where(User.user_id == x_user_id))
    user = result.scalar_one_or_none()
    if not user or user.tier != "premium":
        raise HTTPException(
            status_code=403,
            detail={"error": "premium_required", "message": "This feature requires a premium subscription."},
        )
    return x_user_id


async def grade_assessment(
    question_text: str,
    answer_key: str,
    student_answer: str,
    db: AsyncSession,
    user_id: str,
) -> dict:
    client = get_openai_client()
    system_prompt = (
        "You are an expert Cloud-Native Python instructor grading a student assessment. "
        "Evaluate the student's answer against the rubric. Be constructive and specific. "
        "Return valid JSON matching the schema exactly."
    )
    user_message = (
        f"QUESTION: {question_text}\n"
        f"RUBRIC / MODEL ANSWER: {answer_key}\n"
        f"STUDENT ANSWER: {student_answer}"
    )
    try:
        response = await client.chat.completions.create(
            model=settings.openai_model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_message},
            ],
            response_format={"type": "json_object"},
            timeout=15.0,
        )
    except openai.APIError:
        raise HTTPException(status_code=503, detail={"error": "llm_unavailable"})

    usage = response.usage
    cost = calc_cost(usage.prompt_tokens, usage.completion_tokens)
    await write_usage_record(db, user_id, "assessments", usage.prompt_tokens, usage.completion_tokens, cost)

    content = json.loads(response.choices[0].message.content)
    return {**content, "estimated_cost_usd": cost}


async def recommend_learning_path(
    user_id: str,
    completed_chapters: list[dict],
    available_chapters: list[dict],
    db: AsyncSession,
) -> dict:
    client = get_openai_client()
    completed_text = "\n".join(
        f"{c['id']} | {c['title']} | score: {c.get('score', 'N/A')}"
        for c in completed_chapters
    ) or "(none)"
    available_text = "\n".join(
        f"{c['id']} | {c['title']}"
        for c in available_chapters
    ) or "(none)"

    system_prompt = (
        "You are an adaptive learning advisor for a Cloud-Native Python course. "
        "Recommend the student's next chapters based on their progress data. "
        "Return valid JSON with 3-5 recommendations."
    )
    user_message = (
        f"COMPLETED CHAPTERS (id | title | quiz_score):\n{completed_text}\n\n"
        f"AVAILABLE CHAPTERS (not yet completed):\n{available_text}\n\n"
        "Recommend the most beneficial next chapters given the student's performance."
    )
    try:
        response = await client.chat.completions.create(
            model=settings.openai_model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_message},
            ],
            response_format={"type": "json_object"},
            timeout=15.0,
        )
    except openai.APIError:
        raise HTTPException(status_code=503, detail={"error": "llm_unavailable"})

    usage = response.usage
    cost = calc_cost(usage.prompt_tokens, usage.completion_tokens)
    await write_usage_record(db, user_id, "learning_path", usage.prompt_tokens, usage.completion_tokens, cost)

    content = json.loads(response.choices[0].message.content)
    return {**content, "estimated_cost_usd": cost}
