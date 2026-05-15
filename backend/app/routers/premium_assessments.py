from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import get_db
from app.db.models import AssessmentSubmission
from app.models.premium import GradeRequest, GradeResponse
from app.services import llm_service, r2_service

router = APIRouter()


@router.post("/{quiz_id}/grade", response_model=GradeResponse)
async def grade_quiz(
    quiz_id: str,
    body: GradeRequest,
    user_id: str = Depends(llm_service.require_premium),
    db: AsyncSession = Depends(get_db),
):
    quiz_data = r2_service.get_quiz_by_id(quiz_id)

    questions = quiz_data.get("questions", [])
    if body.question_index >= len(questions):
        raise HTTPException(
            status_code=404,
            detail=f"Question index {body.question_index} not found in quiz {quiz_id}.",
        )

    question_text = questions[body.question_index]["text"]
    answer_options = questions[body.question_index].get("options", [])
    answer_letter = quiz_data["answer_key"][body.question_index]
    answer_key = next(
        (opt for opt in answer_options if opt.startswith(f"{answer_letter}:")),
        answer_letter,
    )

    result = await llm_service.grade_assessment(
        question_text=question_text,
        answer_key=answer_key,
        student_answer=body.answer_text,
        db=db,
        user_id=user_id,
    )

    db.add(AssessmentSubmission(
        user_id=user_id,
        quiz_id=quiz_id,
        question_index=body.question_index,
        answer_text=body.answer_text,
        score=result["score"],
    ))
    await db.commit()

    return GradeResponse(
        quiz_id=quiz_id,
        question_index=body.question_index,
        score=result["score"],
        correct_elements=result["correct_elements"],
        missing_elements=result["missing_elements"],
        explanation=result["explanation"],
        estimated_cost_usd=result["estimated_cost_usd"],
    )
