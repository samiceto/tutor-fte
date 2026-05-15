from fastapi import APIRouter, Depends, Header

from app.main import verify_api_key
from app.models.chapter import Chapter, ChapterMeta, CourseComplete
from app.services import r2_service

router = APIRouter()


def _to_meta(ch: dict) -> ChapterMeta:
    return ChapterMeta(**{k: v for k, v in ch.items() if k != "content" and k != "tags"})


@router.get("", response_model=dict)
async def list_chapters(
    x_user_id: str = Header(...),
    _: str = Depends(verify_api_key),
):
    chapters = r2_service.list_chapters()
    return {"chapters": [_to_meta(c) for c in chapters]}


@router.get("/{chapter_id}", response_model=Chapter)
async def get_chapter(
    chapter_id: str,
    x_user_id: str = Header(...),
    _: str = Depends(verify_api_key),
):
    return r2_service.get_chapter(chapter_id)


@router.get("/{chapter_id}/next")
async def get_next_chapter(
    chapter_id: str,
    x_user_id: str = Header(...),
    _: str = Depends(verify_api_key),
):
    ch = r2_service.get_chapter(chapter_id)
    if ch.get("next_id") is None:
        return CourseComplete(chapter_id=chapter_id)
    return _to_meta(r2_service.get_chapter(ch["next_id"]))


@router.get("/{chapter_id}/previous", response_model=ChapterMeta)
async def get_previous_chapter(
    chapter_id: str,
    x_user_id: str = Header(...),
    _: str = Depends(verify_api_key),
):
    from fastapi import HTTPException
    ch = r2_service.get_chapter(chapter_id)
    if ch.get("previous_id") is None:
        raise HTTPException(status_code=404, detail="Already at the first chapter")
    return _to_meta(r2_service.get_chapter(ch["previous_id"]))
