from pydantic import BaseModel


class ChapterMeta(BaseModel):
    id: str
    title: str
    order: int
    tier: str
    next_id: str | None
    previous_id: str | None


class Chapter(ChapterMeta):
    content: str
    tags: list[str] = []


class CourseComplete(BaseModel):
    message: str = "course_complete"
    chapter_id: str
