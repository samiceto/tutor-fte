from datetime import datetime

from fastapi import APIRouter, Depends, Header, HTTPException

from app.db.database import get_db
from app.main import verify_api_key
from app.models.quiz import Quiz, QuizQuestion, QuizResult, QuizSubmitRequest
from app.services import db_service, r2_service

router = APIRouter()


@router.get("/{chapter_id}", response_model=Quiz)
async def get_quiz(
    chapter_id: str,
    x_user_id: str = Header(...),
    _: str = Depends(verify_api_key),
):
    data = r2_service.get_quiz(chapter_id)
    return Quiz(
        id=data["id"],
        chapter_id=data["chapter_id"],
        questions=[QuizQuestion(**q) for q in data["questions"]],
        passing_score=data.get("passing_score", 70),
    )


@router.post("/{quiz_id}/submit", response_model=QuizResult)
async def submit_quiz(
    quiz_id: str,
    body: QuizSubmitRequest,
    x_user_id: str = Header(...),
    db=Depends(get_db),
    _: str = Depends(verify_api_key),
):
    chapter_id = "ch-" + quiz_id.split("-")[1]
    data = r2_service.get_quiz(chapter_id)

    if len(body.answers) != len(data["questions"]):
        raise HTTPException(
            status_code=422,
            detail=f"Expected {len(data['questions'])} answers, got {len(body.answers)}",
        )

    correct = data["answer_key"]
    hits = sum(1 for a, c in zip(body.answers, correct) if a.upper() == c.upper())
    score = round(hits / len(correct) * 100)

    await db_service.upsert_user(db, body.user_id)
    await db_service.save_submission(db, quiz_id, body.user_id, body.answers, score)

    return QuizResult(
        quiz_id=quiz_id,
        user_id=body.user_id,
        score=score,
        passed=score >= data.get("passing_score", 70),
        correct_answers=correct,
        graded_at=datetime.utcnow(),
    )
