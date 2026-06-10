from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Security
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security.api_key import APIKeyHeader

from app.core.config import settings
from app.db.database import init_db
from app.services import r2_service, search_service

api_key_header = APIKeyHeader(name="X-API-Key", auto_error=False)


def verify_api_key(key: str = Security(api_key_header)) -> str:
    if key != settings.api_key:
        raise HTTPException(status_code=401, detail="Invalid or missing API key")
    return key


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    try:
        index = r2_service.get_search_index()
        search_service.search_service.build_index(index["sections"])
        print(f"✅ BM25 index built — {len(index['sections'])} sections")
    except Exception as e:
        print(f"⚠️  Search index unavailable: {e}")
    yield


app = FastAPI(
    title="Course Companion FTE — Backend",
    description="Zero-LLM deterministic backend for Cloud-Native Python tutoring.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins.split(","),
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["X-API-Key", "X-User-ID", "Content-Type"],
)

from app.routers import access, admin, chapters, progress, quizzes, search  # noqa: E402
from app.routers import premium_assessments, premium_learning_path, premium_usage  # noqa: E402

app.include_router(chapters.router, prefix="/chapters", tags=["chapters"])
app.include_router(search.router, prefix="/search", tags=["search"])
app.include_router(quizzes.router, prefix="/quizzes", tags=["quizzes"])
app.include_router(progress.router, prefix="/progress", tags=["progress"])
app.include_router(access.router, prefix="/access", tags=["access"])
app.include_router(admin.router, prefix="/admin", tags=["admin"])
app.include_router(premium_assessments.router, prefix="/premium/assessments", tags=["premium"])
app.include_router(premium_learning_path.router, prefix="/premium/learning-path", tags=["premium"])
app.include_router(premium_usage.router, prefix="/premium/usage", tags=["premium"])


@app.get("/health", tags=["health"])
async def health():
    return {"status": "ok"}
