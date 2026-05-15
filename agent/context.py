from dataclasses import dataclass, field


@dataclass
class TutoringContext:
    user_id: str
    backend_url: str
    backend_api_key: str
    current_chapter_id: str | None = None
    completed_chapters: list[str] = field(default_factory=list)
