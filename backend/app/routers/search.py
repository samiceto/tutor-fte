from fastapi import APIRouter, Depends, Header, Query

from app.main import verify_api_key
from app.models.search import SearchResult, SearchSection
from app.services.search_service import search_service

router = APIRouter()


@router.get("", response_model=SearchResult)
async def search_content(
    q: str = Query(..., min_length=1, description="Search query"),
    limit: int = Query(default=3, ge=1, le=10),
    x_user_id: str = Header(...),
    _: str = Depends(verify_api_key),
):
    results = search_service.query(q, limit)
    return SearchResult(
        sections=[SearchSection(**r) for r in results],
        query=q,
    )
