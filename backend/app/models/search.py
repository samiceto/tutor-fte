from pydantic import BaseModel


class SearchSection(BaseModel):
    id: str
    chapter_id: str
    text: str
    score: float


class SearchResult(BaseModel):
    sections: list[SearchSection]
    query: str
