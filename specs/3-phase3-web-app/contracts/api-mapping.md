# API Contract Mapping: Phase 3 Web App → Backend

**Branch**: `3-phase3-web-app` | **Date**: 2026-05-15

> Phase 3 introduces **no new backend endpoints**. The Next.js web app consumes the
> existing Phase 1 and Phase 2 API contracts in their entirety. This document maps
> each frontend page/action to the backend endpoints it uses, and documents the one
> backend change needed (CORS).

---

## Backend Change: CORS Middleware

**File**: `backend/app/main.py`
**Type**: Additive (3 lines before existing router registration)

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins.split(","),
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["X-API-Key", "X-User-ID", "Content-Type"],
)
```

**New env var**: `CORS_ORIGINS=https://your-app.vercel.app` (set via `fly secrets set`)

---

## Phase 1 Endpoints Used by Phase 3

All endpoints require `X-API-Key` header. User-scoped endpoints also require `X-User-ID`.

### Chapter Endpoints

| Frontend Action | Method | Path | Response Used |
|----------------|--------|------|--------------|
| Load chapter listing (home page) | GET | `/chapters` | `ChapterMeta[]` list |
| Load chapter content | GET | `/chapters/{id}` | `Chapter` (id, title, content, order, tier, next_id, previous_id) |
| Navigate to next chapter | GET | `/chapters/{id}/next` | `ChapterMeta` |
| Navigate to previous chapter | GET | `/chapters/{id}/previous` | `ChapterMeta` |

### Access Control

| Frontend Action | Method | Path | Response Used |
|----------------|--------|------|--------------|
| Check chapter access before rendering | GET | `/access/check?chapter_id={id}` | `allowed: bool` — if false → render PremiumGate |

### Search

| Frontend Action | Method | Path | Response Used |
|----------------|--------|------|--------------|
| Search bar query (debounced) | GET | `/search?q={query}&limit=5` | `SearchResult[]` — displayed in dropdown |

### Quiz Endpoints

| Frontend Action | Method | Path | Request Body | Response Used |
|----------------|--------|------|-------------|--------------|
| Load quiz for chapter | GET | `/quizzes?chapter_id={id}` | — | `Quiz` (questions, passing_score) |
| Submit multiple-choice answers | POST | `/quizzes/{id}/submit` | `{ answers: string[] }` | `QuizResult` (score, correct_indices) |

### Progress Endpoints

| Frontend Action | Method | Path | Response Used |
|----------------|--------|------|--------------|
| Load progress dashboard data | GET | `/progress/{user_id}` | `ProgressSummary` (completed_chapters, streak_days) |
| Mark chapter complete (on quiz pass) | PUT | `/progress/{user_id}` | 200 OK |

---

## Phase 2 Endpoints Used by Phase 3

Premium endpoints: gate is enforced server-side. If 403 received → render `PremiumGate`.

### LLM-Graded Assessments

| Frontend Action | Method | Path | Request Body | Response Used |
|----------------|--------|------|-------------|--------------|
| Submit free-form assessment answer | POST | `/premium/assessments/{quiz_id}/grade` | `GradeRequest` | `GradeResponse` → render `AssessmentFeedback` card |

**UI behaviour on 403**: Render `PremiumGate` with upgrade prompt.
**UI behaviour on 503**: Render retry message; preserve the answer text in state.

### Adaptive Learning Path

| Frontend Action | Method | Path | Response Used |
|----------------|--------|------|--------------|
| User clicks "Get Recommendations" | GET | `/premium/learning-path/{user_id}/recommend` | `LearningPathResponse` → render `LearningPathPanel` |

**UI behaviour on 403**: Render `PremiumGate`.
**UI behaviour on 503**: Render retry message.

### Usage / Cost Dashboard (Admin)

| Frontend Action | Method | Path | Response Used |
|----------------|--------|------|--------------|
| Admin loads cost dashboard | GET | `/premium/usage/{user_id}` | `UsageResponse` → render `UsageTable` |

**UI behaviour on 403**: Redirect to `/dashboard` with access-denied toast.

---

## Header Reference

Every API call from the Next.js app includes these headers:

| Header | Value | Set by |
|--------|-------|--------|
| `X-API-Key` | `process.env.BACKEND_API_KEY` | `lib/api.ts` (server-only) |
| `X-User-ID` | Session cookie value | `lib/api.ts` (injected from session) |
| `Content-Type` | `application/json` | `lib/api.ts` (POST/PUT only) |

`BACKEND_API_KEY` is a server-only Next.js env var (no `NEXT_PUBLIC_` prefix); it is
never exposed to the browser. Client Components call a Next.js Server Action or API
route which injects the key server-side.

---

## Error → UI Mapping

| HTTP Status | Error Condition | UI Response |
|-------------|----------------|-------------|
| 403 | Non-premium user hits premium endpoint | `PremiumGate` upgrade prompt |
| 403 | Non-admin hits admin endpoint | Redirect to `/dashboard` + toast |
| 404 | Chapter/quiz not found | Not-found page with link back to home |
| 422 | Validation error (answer too long, etc.) | Inline field-level error message |
| 503 | LLM unavailable | Retry card; user's written answer preserved |
| Network error | Backend unreachable | Full-page "Service unavailable" message |
