from datetime import date

from pydantic import BaseModel


class StudentProgress(BaseModel):
    user_id: str
    completed_chapters: list[str]
    quiz_scores: dict[str, int]
    streak_days: int
    last_active_date: date | None
    total_chapters: int


class ProgressUpdateRequest(BaseModel):
    chapter_id: str
