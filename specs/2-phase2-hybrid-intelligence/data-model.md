# Data Model: Phase 2 — Hybrid Intelligence (Paid Premium)

**Branch**: `2-phase2-hybrid-intelligence` | **Date**: 2026-05-15

---

## Storage Split

| Store | What lives here | Notes |
|-------|----------------|-------|
| SQLite (existing) | `hybrid_usage`, `assessment_submissions` | Two new tables appended to Phase 1 schema |
| SQLite (existing) | `users`, `student_progress`, `quiz_submissions` | Phase 1 tables — read-only from Phase 2 |
| Cloudflare R2 (existing) | Chapter content, quiz JSON (incl. answer keys) | Read by `llm_service` for grading rubrics |
| In-process | `openai.AsyncOpenAI` client instance | Created once at startup, reused per request |

**Phase 1 tables are read-only from Phase 2 code.** No columns are added or modified.

---

## New SQLite Tables

### `hybrid_usage`

Records every successful LLM API call for cost auditing and billing transparency.

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | |
| `user_id` | TEXT | FK → users.user_id, NOT NULL | |
| `feature` | TEXT | CHECK IN ('assessments', 'learning_path'), NOT NULL | |
| `prompt_tokens` | INTEGER | NOT NULL, ≥ 0 | |
| `completion_tokens` | INTEGER | NOT NULL, ≥ 0 | |
| `estimated_cost_usd` | REAL | NOT NULL, ≥ 0.0 | Computed at write time |
| `created_at` | DATETIME | NOT NULL, DEFAULT utcnow | |

**Indexes**: `(user_id, created_at)` for per-user monthly queries.

**SQLAlchemy ORM**:
```python
class HybridUsage(Base):
    __tablename__ = "hybrid_usage"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.user_id"), nullable=False)
    feature: Mapped[str] = mapped_column(String, nullable=False)
    prompt_tokens: Mapped[int] = mapped_column(Integer, nullable=False)
    completion_tokens: Mapped[int] = mapped_column(Integer, nullable=False)
    estimated_cost_usd: Mapped[float] = mapped_column(Float, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    __table_args__ = (
        CheckConstraint("feature IN ('assessments', 'learning_path')", name="feature_values"),
        Index("ix_hybrid_usage_user_date", "user_id", "created_at"),
    )
```

---

### `assessment_submissions`

Records every free-form answer submitted for LLM grading (audit trail + re-grading support).

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | |
| `user_id` | TEXT | FK → users.user_id, NOT NULL | |
| `quiz_id` | TEXT | NOT NULL | R2 quiz ID (e.g. `quiz-001`) |
| `question_index` | INTEGER | NOT NULL, ≥ 0 | Index within quiz questions array |
| `answer_text` | TEXT | NOT NULL, len ≤ 2000 | Student's free-form answer |
| `score` | INTEGER | NOT NULL, 0–100 | LLM-assigned score |
| `submitted_at` | DATETIME | NOT NULL, DEFAULT utcnow | |

**SQLAlchemy ORM**:
```python
class AssessmentSubmission(Base):
    __tablename__ = "assessment_submissions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.user_id"), nullable=False)
    quiz_id: Mapped[str] = mapped_column(String, nullable=False)
    question_index: Mapped[int] = mapped_column(Integer, nullable=False)
    answer_text: Mapped[str] = mapped_column(Text, nullable=False)
    score: Mapped[int] = mapped_column(Integer, nullable=False)
    submitted_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    __table_args__ = (
        CheckConstraint("score BETWEEN 0 AND 100", name="assessment_score_range"),
    )
```

---

## Pydantic Request / Response Models (`backend/app/models/premium.py`)

### Request: Grading

```python
class GradeRequest(BaseModel):
    question_index: int = Field(..., ge=0)
    answer_text: str = Field(..., min_length=1, max_length=2000)
```

### Response: Grading

```python
class GradeResponse(BaseModel):
    quiz_id: str
    question_index: int
    score: int                     # 0–100
    correct_elements: list[str]
    missing_elements: list[str]
    explanation: str
    estimated_cost_usd: float
```

### Response: Learning Path

```python
class ChapterRecommendation(BaseModel):
    chapter_id: str
    chapter_title: str
    rationale: str

class LearningPathResponse(BaseModel):
    user_id: str
    recommendations: list[ChapterRecommendation]  # 3–5 items
    estimated_cost_usd: float
```

### Response: Usage Record

```python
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
```

---

## R2 Data Read (No Changes to R2 Layout)

Phase 2 reads existing R2 objects created by Phase 1:

| R2 Object | Phase 2 Usage | Notes |
|-----------|--------------|-------|
| `quizzes/quiz-{NNN}.json` | Grading service reads `answer_key` + `questions[n].text` as rubric context | `answer_key` MUST be stripped from all API responses (Phase 1 rule) but is used internally by `llm_service` |
| `chapters/ch-{NNN}.json` | Learning path service reads `id` + `title` for available-chapters list | Full `content` is NOT sent to LLM (token cost); only metadata |

---

## Environment Variables (New)

Added to `backend/.env` and `backend/.env.example`:

| Variable | Type | Required | Default | Notes |
|----------|------|----------|---------|-------|
| `OPENAI_API_KEY` | string | Yes | — | OpenAI API key for hybrid features |
| `OPENAI_MODEL` | string | No | `gpt-4o-mini` | Override for testing with cheaper/faster model |

---

## Cost Calculation Constants

```python
# backend/app/services/llm_service.py
OPENAI_INPUT_PRICE_PER_TOKEN  = 0.00000015  # $0.15 / 1M input tokens
OPENAI_OUTPUT_PRICE_PER_TOKEN = 0.00000060  # $0.60 / 1M output tokens

def calc_cost(prompt_tokens: int, completion_tokens: int) -> float:
    return (
        prompt_tokens  * OPENAI_INPUT_PRICE_PER_TOKEN
        + completion_tokens * OPENAI_OUTPUT_PRICE_PER_TOKEN
    )
```
