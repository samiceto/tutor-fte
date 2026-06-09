# Implementation Plan: Phase 2 — Hybrid Intelligence (Paid Premium)

**Branch**: `2-phase2-hybrid-intelligence` | **Date**: 2026-05-15 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/2-phase2-hybrid-intelligence/spec.md`

---

## Summary

Add two premium, LLM-powered features to the existing FastAPI backend — LLM-Graded
Assessments and Adaptive Learning Path — using OpenAI GPT-4o-mini with structured
outputs. All Phase 1 routes remain untouched. New routes live under `/premium/*`,
are gated by a FastAPI dependency that checks `users.tier == 'premium'` before any
LLM call, and write cost records to a new `hybrid_usage` table on every successful call.

---

## Technical Context

**Language/Version**: Python 3.12 (matching Phase 1)
**Primary Dependencies**: FastAPI 0.115+, Pydantic v2, SQLAlchemy 2.0 async,
  aiosqlite, `openai>=1.30.0` (new for Phase 2), httpx (existing)
**Storage**: SQLite via aiosqlite (Phase 1 existing file); Cloudflare R2 via boto3
  (read-only for quiz rubrics)
**Testing**: pytest + httpx AsyncClient; OpenAI client mocked with `unittest.mock.AsyncMock`
**Target Platform**: Linux server (Fly.io, same Dockerfile as Phase 1)
**Project Type**: Backend-only (web API); ChatGPT App frontend calls new `/premium/*` tools
**Performance Goals**: p95 grading response ≤ 10 s (SC-001); all other responses ≤ 500 ms
**Constraints**: Zero LLM calls on non-premium routes; zero real LLM tokens in CI tests;
  Phase 1 routers not modified
**Scale/Scope**: Same single-user SQLite deployment as Phase 1; cost target ≤ $0.10/user/month

---

## Constitution Check

*Re-checked after Phase 1 design. All gates pass.*

### Phase 2 Principles

| Principle | Requirement | Status |
|-----------|-------------|--------|
| P-I: Feature-scoped | LLM calls only in `/premium/*` routes | ✅ `llm_service.py` called only from `premium_*.py` routers |
| P-II: User-initiated | No background/auto-trigger | ✅ Only explicit HTTP POST/GET calls invoke LLM |
| P-III: Premium gate | 403 before any LLM token consumed | ✅ `Depends(require_premium)` first in handler signature |
| P-IV: Cost tracked | `hybrid_usage` row per successful call | ✅ Written inside `llm_service` after `usage` extracted from response |
| P-V: Route isolation | Separate routers; Phase 1 untouched | ✅ `premium_assessments.py`, `premium_learning_path.py`, `premium_usage.py` are new files; no Phase 1 file edited |
| P-VI: Why-hybrid justification | Present in spec.md | ✅ See "Why LLM Is Necessary" section in spec.md |

### Phase 1 Principles (still active for all non-premium routes)

| Principle | Status |
|-----------|--------|
| I. Zero-Backend-LLM on Phase 1 routes | ✅ `openai` package imported only in `llm_service.py` and `premium_*.py` |
| IV. Dual-Frontend Separation | ✅ New routers added to same FastAPI app; contract-based |
| VI. Spec-Driven Development | ✅ spec → plan → tasks → implement |
| VII. No Secrets in Code | ✅ `OPENAI_API_KEY` loaded via `pydantic_settings` from `.env` |

---

## Project Structure

### Documentation (this feature)

```text
specs/2-phase2-hybrid-intelligence/
├── plan.md              ← this file
├── research.md          ← Phase 0 decisions
├── data-model.md        ← new tables + Pydantic schemas
├── quickstart.md        ← dev setup + smoke tests
├── contracts/
│   └── openapi.yaml     ← Phase 2 endpoint contracts
└── tasks.md             ← /sp.tasks output (not yet created)
```

### Source Code Changes (additive only — no Phase 1 file modified)

```text
backend/
├── app/
│   ├── main.py                          ← ADD: include_router for 3 new routers
│   ├── core/
│   │   └── config.py                    ← ADD: openai_api_key + openai_model fields
│   ├── db/
│   │   └── models.py                    ← ADD: HybridUsage + AssessmentSubmission ORM models
│   ├── models/
│   │   └── premium.py                   ← NEW: GradeRequest/Response, LearningPath*, Usage* schemas
│   ├── routers/
│   │   ├── premium_assessments.py       ← NEW: POST /premium/assessments/{quiz_id}/grade
│   │   ├── premium_learning_path.py     ← NEW: GET /premium/learning-path/{user_id}/recommend
│   │   └── premium_usage.py             ← NEW: GET /premium/usage/{user_id}
│   └── services/
│       └── llm_service.py               ← NEW: OpenAI client, grade_assessment(), recommend_learning_path()
├── tests/
│   └── premium/
│       ├── __init__.py                  ← NEW
│       ├── conftest.py                  ← NEW: premium user fixture, mock LLM fixture
│       ├── test_assessments.py          ← NEW: grading endpoint tests
│       ├── test_learning_path.py        ← NEW: learning path endpoint tests
│       └── test_usage.py               ← NEW: usage endpoint tests
├── .env.example                         ← ADD: OPENAI_API_KEY, OPENAI_MODEL
└── requirements.txt                     ← ADD: openai>=1.30.0
```

**Structure Decision**: Additive-only changes to the existing single-project backend.
No new top-level directories. Phase 1 files with `ADD` annotations receive the minimum
necessary change (a few lines each); all new logic lives in new files.

---

## Phase 0 Summary — Research Decisions

All decisions resolved in `research.md`. Key findings:

| Decision | Choice | Rationale |
|----------|--------|-----------|
| LLM provider | OpenAI GPT-4o-mini | Cost ~$0.004/user/month; structured outputs; existing API key |
| Response format | Structured Outputs (JSON schema) | Eliminates fragile JSON parsing; Pydantic schema as contract |
| Premium gate | FastAPI `Depends(require_premium)` | Single implementation; 403 before any processing |
| Cost tracking | New `hybrid_usage` SQLAlchemy table | Append-only, per-call, same SQLite file |
| LLM abstraction | `llm_service.py` service layer | Mockable in tests; provider-agnostic interface |
| DB migration | SQLAlchemy `create_all` (Phase 1 pattern) | No Alembic needed for SQLite hackathon setup |
| CI test strategy | Mock `openai.AsyncOpenAI` with `AsyncMock` | Zero real tokens; deterministic; fast |

---

## Phase 1 Design Details

### 1. New ORM Models (`backend/app/db/models.py`)

Two tables appended — no existing table modified:

```python
class HybridUsage(Base):
    __tablename__ = "hybrid_usage"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.user_id"), nullable=False)
    feature: Mapped[str] = mapped_column(String, nullable=False)           # 'assessments' | 'learning_path'
    prompt_tokens: Mapped[int] = mapped_column(Integer, nullable=False)
    completion_tokens: Mapped[int] = mapped_column(Integer, nullable=False)
    estimated_cost_usd: Mapped[float] = mapped_column(Float, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    __table_args__ = (
        CheckConstraint("feature IN ('assessments', 'learning_path')"),
        Index("ix_hybrid_usage_user_date", "user_id", "created_at"),
    )

class AssessmentSubmission(Base):
    __tablename__ = "assessment_submissions"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.user_id"), nullable=False)
    quiz_id: Mapped[str] = mapped_column(String, nullable=False)
    question_index: Mapped[int] = mapped_column(Integer, nullable=False)
    answer_text: Mapped[str] = mapped_column(Text, nullable=False)
    score: Mapped[int] = mapped_column(Integer, nullable=False)
    submitted_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    __table_args__ = (CheckConstraint("score BETWEEN 0 AND 100"),)
```

### 2. Config Extension (`backend/app/core/config.py`)

Two new fields added to `Settings`:

```python
openai_api_key: str = ""           # Required in production; empty triggers 503 on LLM calls
openai_model: str = "gpt-4o-mini"  # Override for tests
```

### 3. LLM Service (`backend/app/services/llm_service.py`)

Core interface:

```python
async def grade_assessment(
    question_text: str,
    answer_key: str,
    student_answer: str,
    db: AsyncSession,
    user_id: str,
) -> GradeServiceResult:
    # 1. Build prompt + call AsyncOpenAI with structured output schema
    # 2. Extract usage.prompt_tokens, usage.completion_tokens
    # 3. Compute cost via calc_cost()
    # 4. Write HybridUsage row + AssessmentSubmission row to db
    # 5. Return typed GradeServiceResult

async def recommend_learning_path(
    user_id: str,
    completed_chapters: list[dict],     # [{id, title, score}]
    available_chapters: list[dict],     # [{id, title}]
    db: AsyncSession,
) -> LearningPathServiceResult:
    # 1. Build prompt + call AsyncOpenAI with structured output schema
    # 2. Extract usage, compute cost, write HybridUsage row
    # 3. Return typed LearningPathServiceResult
```

Error handling:
- `openai.APIError` / network error → raise `HTTPException(503, LlmUnavailableError)`
- Malformed structured output (schema violation) → raise `HTTPException(503, LlmUnavailableError)`
- In both cases: no `HybridUsage` row is written

### 4. Premium Gate Dependency

```python
# backend/app/routers/premium_assessments.py (and other premium routers)

async def require_premium(
    x_user_id: str = Header(...),
    db: AsyncSession = Depends(get_db),
) -> str:
    user = await db.get(User, x_user_id)
    if not user or user.tier != "premium":
        raise HTTPException(
            status_code=403,
            detail={"error": "premium_required",
                    "message": "This feature requires a premium subscription."}
        )
    return x_user_id
```

### 5. Router Registration (`backend/app/main.py`)

Three lines appended to existing `include_router` block:

```python
from app.routers import premium_assessments, premium_learning_path, premium_usage

app.include_router(premium_assessments.router, prefix="/premium/assessments", tags=["premium"])
app.include_router(premium_learning_path.router, prefix="/premium/learning-path", tags=["premium"])
app.include_router(premium_usage.router, prefix="/premium/usage", tags=["premium"])
```

### 6. Grading Prompts

**System prompt**:
```
You are an expert Cloud-Native Python instructor grading a student assessment.
Evaluate the student's answer against the rubric. Be constructive and specific.
Return valid JSON matching the schema exactly.
```

**User message**:
```
QUESTION: {question_text}
RUBRIC / MODEL ANSWER: {answer_key}
STUDENT ANSWER: {student_answer}
```

**Structured output schema**: maps to `GradeServiceResult` Pydantic model.

### 7. Learning Path Prompts

**System prompt**:
```
You are an adaptive learning advisor for a Cloud-Native Python course.
Recommend the student's next chapters based on their progress data.
Return valid JSON with 3–5 recommendations.
```

**User message**:
```
COMPLETED CHAPTERS (id | title | quiz_score):
{tabular list}

AVAILABLE CHAPTERS (not yet completed):
{tabular list}

Recommend the most beneficial next chapters given the student's performance.
```

---

## Complexity Tracking

No constitution violations. No complexity table needed.

---

## Risk Register

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| OpenAI API latency spike | Medium | SC-001 breach (>10 s) | Timeout set to 15 s in client; 503 returned to user with retry message |
| Structured output schema mismatch on model update | Low | 503 errors in production | Pin `openai_model` in env; validate schema in CI |
| `hybrid_usage` write fails after LLM responds | Low | Untracked cost | Wrap in DB transaction; if write fails, return 503 (no cost leak to user but call is un-billed) |

---

## Acceptance Gate (Post-Implementation)

Before Phase 2 is declared complete, ALL of the following MUST pass:

- [ ] `pytest tests/premium/ -v` — all tests green with mocked LLM (zero real tokens)
- [ ] `pytest tests/ -v` — Phase 1 tests still green (no regression)
- [ ] `grep -r "openai" backend/app/routers/chapters.py backend/app/routers/quizzes.py backend/app/routers/progress.py backend/app/routers/search.py backend/app/routers/access.py` returns nothing
- [ ] `curl .../premium/assessments/quiz-001/grade` with a free-tier user returns 403
- [ ] `curl .../premium/usage/{user_id}` after grading returns at least 1 record with `estimated_cost_usd > 0`
- [ ] `fly deploy` succeeds with `OPENAI_API_KEY` secret set
