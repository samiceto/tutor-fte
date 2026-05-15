from datetime import datetime

from pydantic import BaseModel, Field


class GradeRequest(BaseModel):
    question_index: int = Field(..., ge=0)
    answer_text: str = Field(..., min_length=1, max_length=2000)


class GradeResponse(BaseModel):
    quiz_id: str
    question_index: int
    score: int
    correct_elements: list[str]
    missing_elements: list[str]
    explanation: str
    estimated_cost_usd: float


class ChapterRecommendation(BaseModel):
    chapter_id: str
    chapter_title: str
    rationale: str


class LearningPathResponse(BaseModel):
    user_id: str
    recommendations: list[ChapterRecommendation]
    estimated_cost_usd: float


class UsageRecord(BaseModel):
    id: int
    feature: str
    prompt_tokens: int
    completion_tokens: int
    estimated_cost_usd: float
    created_at: datetime


class UsageResponse(BaseModel):
    user_id: str
    total_cost_usd: float
    records: list[UsageRecord]
