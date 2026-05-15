from datetime import datetime

from pydantic import BaseModel, model_validator


class QuizQuestion(BaseModel):
    index: int
    text: str
    options: list[str]


class Quiz(BaseModel):
    id: str
    chapter_id: str
    questions: list[QuizQuestion]
    passing_score: int = 70


class QuizSubmitRequest(BaseModel):
    user_id: str
    answers: list[str]


class QuizResult(BaseModel):
    quiz_id: str
    user_id: str
    score: int
    passed: bool
    correct_answers: list[str]
    graded_at: datetime
