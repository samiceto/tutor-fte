# Research: Phase 2 — Hybrid Intelligence (Paid Premium)

**Branch**: `2-phase2-hybrid-intelligence` | **Date**: 2026-05-15

---

## Decision 1: LLM Provider and Model — OpenAI GPT-4o-mini

**Decision**: Use **OpenAI GPT-4o-mini** via the `openai` Python async client for
both hybrid features (grading and learning path).

**Rationale**:
- GPT-4o-mini delivers GPT-4 class instruction-following at ~10× lower cost than GPT-4o
- Supports **structured outputs** (JSON schema-constrained responses) — eliminates
  fragile JSON parsing and guarantees response shape
- The project already uses an OpenAI API key for the agent frontend; no new vendor
  account required
- p95 response time for ~700-token prompts is ~2–4 seconds, within the 10-second
  SC-001 budget
- Async client (`openai.AsyncOpenAI`) integrates cleanly with FastAPI's async handlers

**Cost estimate** (GPT-4o-mini as of May 2026: $0.15/1M input, $0.60/1M output):

| Interaction | Input tokens | Output tokens | Cost per call |
|-------------|-------------|---------------|---------------|
| LLM grading | ~500 | ~200 | ~$0.00020 |
| Learning path | ~800 | ~300 | ~$0.00030 |
| 10 grading + 5 path calls/month | — | — | **~$0.0035** |

Monthly cost per active premium user is ~$0.004 — well under the $0.10 SC-005 target.

**Alternatives considered**:
- GPT-4o: 10× more expensive, latency higher, not justified for this use case — rejected
- Anthropic Claude Haiku: competitive price, but adding a second vendor increases secret
  management complexity with no functional benefit — deferred
- Mistral / open weights (self-hosted): requires inference infrastructure, contradicts
  the "no new infrastructure" constraint — rejected

---

## Decision 2: Structured Outputs for LLM Responses

**Decision**: Use OpenAI **Structured Outputs** (`response_format={"type": "json_schema",
"json_schema": {...}}`) for both hybrid endpoints to guarantee a parseable response shape.

**Rationale**:
- Eliminates `json.loads` + try/except brittle parsing that can silently corrupt scores
- Pydantic model can be passed directly as the schema — zero extra serialisation code
- If the model cannot comply, OpenAI raises an error (no silent partial JSON) — making
  error handling straightforward (catch → 503)

**Grading response schema**:
```json
{
  "score": 75,
  "correct_elements": ["Correctly identified immutable containers"],
  "missing_elements": ["Did not mention namespace isolation"],
  "explanation": "Good understanding of immutability, but the key mechanism..."
}
```

**Learning path response schema**:
```json
{
  "recommendations": [
    {"chapter_id": "ch-004", "chapter_title": "Kubernetes Pods", "rationale": "..."},
    {"chapter_id": "ch-007", "chapter_title": "Helm Charts", "rationale": "..."}
  ]
}
```

**Alternatives considered**:
- Free-form text + regex extraction: fragile, breaks on model phrasing variation — rejected
- OpenAI Function calling: older pattern, structured outputs supersede it — rejected

---

## Decision 3: Premium Gate Implementation

**Decision**: Implement the premium gate as a **FastAPI dependency** (`Depends(require_premium)`)
injected into every hybrid route handler. The dependency reads `X-User-ID` from the request
header, queries the existing `users.tier` column, and raises `HTTPException(403)` if the
tier is not `premium`.

**Rationale**:
- Single implementation, applied declaratively — no copy-paste gate logic per endpoint
- Raises 403 before any downstream processing (including R2 reads), satisfying "gate MUST
  be first operation" (P-III)
- Reuses the existing `users` table and `X-User-ID` header convention from Phase 1 — no
  schema migration needed for the gate itself
- Phase 1 routes are untouched; the dependency is only registered on Phase 2 routers

**Dependency signature**:
```python
async def require_premium(
    x_user_id: str = Header(...),
    db: AsyncSession = Depends(get_db),
) -> str:
    user = await db.get(User, x_user_id)
    if not user or user.tier != "premium":
        raise HTTPException(403, detail={"error": "premium_required",
                                          "message": "Upgrade to premium..."})
    return x_user_id
```

**Alternatives considered**:
- Middleware-level gate: harder to test in isolation, leaks to all routes — rejected
- OAuth2 scope check: no OAuth in Phase 1/2, out of scope — rejected

---

## Decision 4: Cost Tracking — New `hybrid_usage` Table

**Decision**: Add a new SQLAlchemy ORM model `HybridUsage` to `backend/app/db/models.py`
with columns `user_id`, `feature`, `prompt_tokens`, `completion_tokens`,
`estimated_cost_usd`, `created_at`. Write a record after every successful LLM response
inside `llm_service.py`.

**Cost formula**:
```python
INPUT_PRICE  = 0.00000015  # $0.15 / 1M tokens
OUTPUT_PRICE = 0.00000060  # $0.60 / 1M tokens
cost = usage.prompt_tokens * INPUT_PRICE + usage.completion_tokens * OUTPUT_PRICE
```

**Rationale**:
- Keeps cost audit data close to other transactional data (same SQLite file, same session)
- `created_at` + `feature` index enables efficient per-user monthly aggregation
- Table is append-only; no updates needed, simplifying rollback

**Alternatives considered**:
- In-memory counter: lost on restart, useless for long-term analysis — rejected
- Separate cost database: adds operational complexity for a hackathon — rejected

---

## Decision 5: LLM Service Layer — `llm_service.py`

**Decision**: Introduce `backend/app/services/llm_service.py` as a thin async wrapper
around `openai.AsyncOpenAI`. It provides two public coroutines:
`grade_assessment(...)` and `recommend_learning_path(...)`. Both accept domain objects
(not raw strings) and handle structured-output parsing + cost recording internally.

**Rationale**:
- Single place to swap model, temperature, or provider without touching router code
- Centralised cost recording ensures no hybrid call is ever untracked
- Testable in isolation: mock `openai.AsyncOpenAI` in unit tests without routing machinery

**Prompt design (grading)**:
```
SYSTEM: You are an expert instructor grading a Cloud-Native Python course assessment.
        Evaluate the student's answer using the rubric below. Return structured JSON only.
RUBRIC: {answer_key / model_answer from R2 quiz JSON}
QUESTION: {question text}
STUDENT ANSWER: {submitted text}
```

**Prompt design (learning path)**:
```
SYSTEM: You are an adaptive learning advisor for a Cloud-Native Python course.
        Recommend the student's next chapters based on their progress.
        Return structured JSON with 3-5 recommendations and one-sentence rationale each.
AVAILABLE CHAPTERS: {list of chapter ids + titles not yet completed}
COMPLETED CHAPTERS: {id, title, quiz_score for each completed chapter}
```

**Alternatives considered**:
- Inline LLM calls in router handlers: not testable, not reusable — rejected
- LangChain / LlamaIndex: heavy dependencies with no benefit for 2 prompts — rejected

---

## Decision 6: Database Migration Strategy — SQLAlchemy `create_all`

**Decision**: Add the two new ORM models (`HybridUsage`, `AssessmentSubmission`) to
`backend/app/db/models.py` and call `Base.metadata.create_all(bind=engine)` on startup
(already done by Phase 1). This creates the new tables on first deployment without a
migration tool.

**Rationale**:
- Phase 1 already uses `create_all` on startup; extending it costs nothing
- SQLite supports `create_all` with `checkfirst=True` semantics; existing tables are safe
- For a hackathon with a single SQLite file, Alembic adds complexity without benefit

**Alternatives considered**:
- Alembic migrations: correct for production multi-db, overkill for hackathon SQLite — deferred
- Manual SQL migration: error-prone, no ORM benefits — rejected

---

## Decision 7: Test Strategy — Mock OpenAI Client in CI

**Decision**: In `backend/tests/premium/`, mock `openai.AsyncOpenAI` using `unittest.mock.AsyncMock`
so that CI tests never make real LLM calls. Each test injects a fixture that returns a
pre-defined structured response matching the expected JSON schema.

**Rationale**:
- Zero real token spend in CI (SC-007)
- Tests run deterministically with no network dependency
- The mock validates that the service layer correctly maps the structured output to the
  Pydantic response model

**Alternatives considered**:
- VCR cassettes: complex setup for async clients, flaky on schema changes — rejected
- Real API calls in CI with test key: costs money, non-deterministic, slow — rejected
