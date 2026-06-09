# Tasks: Phase 2 — Hybrid Intelligence (Paid Premium)

**Input**: Design documents from `/specs/2-phase2-hybrid-intelligence/`
**Branch**: `2-phase2-hybrid-intelligence`
**Date**: 2026-05-15

**Tests**: Included — SC-007 in spec.md explicitly requires integration tests with mocked LLM for all hybrid endpoints.

**Organization**: Tasks grouped by user story. Phase 1 and Phase 2 are shared infrastructure; Phase 3–5 map to US1/US2/US3 from spec.md.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story (US1 = LLM Grading, US2 = Adaptive Learning Path, US3 = Usage Visibility)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Add new dependency, env config, and test skeleton — no Phase 1 logic changed.

- [X] T001 Add `openai>=1.30.0` to `backend/requirements.txt` and run `pip install openai>=1.30.0` in the backend venv
- [X] T002 [P] Add `OPENAI_API_KEY=your-openai-api-key-here` and `OPENAI_MODEL=gpt-4o-mini` to `backend/.env.example`
- [X] T003 [P] Add `openai_api_key: str = ""` and `openai_model: str = "gpt-4o-mini"` fields to `Settings` class in `backend/app/core/config.py`
- [X] T004 [P] Create empty `backend/tests/premium/__init__.py`

**Checkpoint**: `pip show openai` succeeds; `backend/.env.example` contains both new vars; `settings.openai_api_key` resolves without error.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: New ORM tables, Pydantic schemas, LLM service skeleton, premium gate, and test fixtures — required by all three user stories.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T005 Append `HybridUsage` and `AssessmentSubmission` ORM model classes to `backend/app/db/models.py` (add `Float`, `Index` imports; use `Base` from same file; add `CheckConstraint` + `Index` on `hybrid_usage`)
- [X] T006 Create `backend/app/models/premium.py` with six Pydantic v2 models: `GradeRequest`, `GradeResponse`, `ChapterRecommendation`, `LearningPathResponse`, `UsageRecord`, `UsageResponse` (field types and constraints per data-model.md)
- [X] T007 Create `backend/app/services/llm_service.py` with: `AsyncOpenAI` client singleton using `settings.openai_api_key`; `calc_cost(prompt_tokens, completion_tokens) -> float`; `write_usage_record(db, user_id, feature, usage, cost) -> HybridUsage` async helper; `require_premium(x_user_id: str = Header(...), db = Depends(get_db)) -> str` dependency that raises `HTTPException(403)` for non-premium users
- [X] T008 Create `backend/tests/premium/conftest.py` with three pytest fixtures: `premium_client` (AsyncClient with a seeded `tier='premium'` user in test DB), `free_client` (AsyncClient with `tier='free'` user), `mock_llm` (patches `openai.AsyncOpenAI` with `AsyncMock` returning a pre-built structured response matching `GradeResponse` schema; a second variant for `LearningPathResponse`)
- [X] T009 Add three `include_router` calls to `backend/app/main.py` — import `premium_assessments`, `premium_learning_path`, `premium_usage` from `app.routers` and mount under `/premium/assessments`, `/premium/learning-path`, `/premium/usage` respectively (routers stubs can be empty `APIRouter()` files for now)
- [X] T010 [P] Create stub router files that will be filled in later phases: `backend/app/routers/premium_assessments.py` (empty `APIRouter()`), `backend/app/routers/premium_learning_path.py` (empty `APIRouter()`), `backend/app/routers/premium_usage.py` (empty `APIRouter()`)

**Checkpoint**: `uvicorn app.main:app --reload` starts without import errors; `/docs` shows three empty `/premium/*` tag groups; `pytest tests/premium/conftest.py --collect-only` shows fixtures collected.

---

## Phase 3: User Story 1 — LLM-Graded Assessments (Priority: P1) 🎯 MVP

**Goal**: Premium users submit a free-form answer and receive a structured score + feedback from GPT-4o-mini, grounded in the quiz rubric from R2.

**Independent Test**: `POST /premium/assessments/quiz-001/grade` with a premium user and a valid answer returns `{"score": <int>, "correct_elements": [...], "missing_elements": [...], "explanation": "..."}` with HTTP 200. Free-tier user receives 403.

### Tests for User Story 1

> **Write these FIRST — they must FAIL before T013 is implemented**

- [X] T011 [P] [US1] Write all contract tests for `POST /premium/assessments/{quiz_id}/grade` in `backend/tests/premium/test_assessments.py`:
  - 200: premium user + correct answer → score ≥ 80, non-empty `correct_elements`
  - 200: premium user + partial answer → 40 ≤ score ≤ 79
  - 200: premium user + wrong answer → score < 40
  - 403: free-tier user → `{"error": "premium_required"}` before any LLM call (assert mock never called)
  - 422: empty `answer_text` → validation error
  - 422: `answer_text` > 2000 chars → validation error
  - 404: quiz ID not found in R2 → `{"detail": "Quiz ... not found."}`
  - 503: `mock_llm` raises `openai.APIError` → `{"error": "llm_unavailable"}`

### Implementation for User Story 1

- [X] T012 [US1] Implement `grade_assessment(question_text, answer_key, student_answer, db, user_id) -> GradeResponse` in `backend/app/services/llm_service.py`: build system + user message with rubric; call `AsyncOpenAI` with `response_format` JSON schema matching `GradeResponse`; on `openai.APIError` raise `HTTPException(503)`; on success call `write_usage_record()` and return typed result
- [X] T013 [US1] Implement `POST /{quiz_id}/grade` handler in `backend/app/routers/premium_assessments.py`: `Depends(require_premium)` first; validate `GradeRequest`; fetch quiz from R2 via `r2_service`; extract `question_text` and `answer_key[question_index]`; call `llm_service.grade_assessment()`; write `AssessmentSubmission` row; return `GradeResponse`
- [X] T014 [US1] Run `pytest backend/tests/premium/test_assessments.py -v` — all 8 test cases must pass with mocked LLM (zero real tokens consumed)

**Checkpoint**: All US1 tests green; `grep -r "openai" backend/app/routers/chapters.py backend/app/routers/quizzes.py` returns nothing (Phase 1 audit passes).

---

## Phase 4: User Story 2 — Adaptive Learning Path (Priority: P2)

**Goal**: Premium users receive 3–5 ordered chapter recommendations with per-chapter rationale, generated by GPT-4o-mini from their completed chapters and quiz scores.

**Independent Test**: `GET /premium/learning-path/{user_id}/recommend` with a premium user who has completed 3 chapters returns `{"recommendations": [{"chapter_id": ..., "chapter_title": ..., "rationale": ...}, ...]}` with 3–5 items. Free-tier user receives 403.

### Tests for User Story 2

> **Write these FIRST — they must FAIL before T017 is implemented**

- [X] T015 [P] [US2] Write all contract tests for `GET /premium/learning-path/{user_id}/recommend` in `backend/tests/premium/test_learning_path.py`:
  - 200: premium user with 3 completed chapters → 3–5 recommendations, each with `chapter_id`, `chapter_title`, `rationale`
  - 200: premium user with all chapters completed → recommendations reference lowest-scored chapters (mock LLM returns completion message + review suggestions)
  - 200: premium user with no prior activity → default onboarding sequence returned (mock LLM returns first 3–5 chapter IDs)
  - 403: free-tier user → 403 before LLM call (assert mock never called)
  - 503: `mock_llm` raises `openai.APIError` → `{"error": "llm_unavailable"}`

### Implementation for User Story 2

- [X] T016 [US2] Implement `recommend_learning_path(user_id, completed_chapters, available_chapters, db) -> LearningPathResponse` in `backend/app/services/llm_service.py`: build tabular prompt with completed chapter IDs/titles/scores and available chapter IDs/titles; call `AsyncOpenAI` with JSON schema matching `LearningPathResponse`; on error raise `HTTPException(503)`; on success call `write_usage_record(feature="learning_path")` and return typed result
- [X] T017 [US2] Implement `GET /{user_id}/recommend` handler in `backend/app/routers/premium_learning_path.py`: `Depends(require_premium)` first; query `StudentProgress` + `QuizSubmission` from DB to build `completed_chapters` list; fetch all chapter metadata from R2 and filter to not-yet-completed for `available_chapters`; call `llm_service.recommend_learning_path()`; return `LearningPathResponse`
- [X] T018 [US2] Run `pytest backend/tests/premium/test_learning_path.py -v` — all 5 test cases must pass with mocked LLM

**Checkpoint**: All US2 tests green; US1 tests still green (no regression).

---

## Phase 5: User Story 3 — Premium Usage Cost Visibility (Priority: P3)

**Goal**: A user (self) or admin can query all hybrid LLM calls they've made, with token counts and estimated USD cost per call, plus a running total.

**Independent Test**: `GET /premium/usage/{user_id}` after 5 grading + 2 learning-path calls returns `{"total_cost_usd": <float>, "records": [<7 items>]}` where each record has `feature`, `prompt_tokens`, `completion_tokens`, `estimated_cost_usd`, `created_at`.

### Tests for User Story 3

> **Write these FIRST — they must FAIL before T020 is implemented**

- [X] T019 [P] [US3] Write all contract tests for `GET /premium/usage/{user_id}` in `backend/tests/premium/test_usage.py`:
  - 200: self-access after seeding 3 `hybrid_usage` rows → response contains exactly 3 records, `total_cost_usd` equals sum of records
  - 200: admin user accessing another user's records → full history returned
  - 403: non-admin user accessing another user's records → 403
  - 200: user with no hybrid calls → `{"total_cost_usd": 0.0, "records": []}`
  - 404: user_id does not exist in `users` table → 404

### Implementation for User Story 3

- [X] T020 [US3] Implement `GET /{user_id}` handler in `backend/app/routers/premium_usage.py`: check `X-User-ID == user_id` OR `users.is_admin` (or hardcoded admin ID from config) — raise `HTTPException(403)` if neither; query all `HybridUsage` rows for `user_id` ordered by `created_at`; compute `total_cost_usd`; return `UsageResponse`
- [X] T021 [US3] Run `pytest backend/tests/premium/test_usage.py -v` — all 5 test cases must pass

**Checkpoint**: All US3 tests green; all US1 + US2 tests still green.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Verification, zero-LLM audit, and deployment validation.

- [X] T022 Run zero-LLM audit on all Phase 1 routers: `grep -r "openai\|anthropic" backend/app/routers/chapters.py backend/app/routers/quizzes.py backend/app/routers/progress.py backend/app/routers/search.py backend/app/routers/access.py` — must return empty
- [X] T023 [P] Run full test suite `pytest backend/tests/ -v` — all Phase 1 and Phase 2 tests must pass; confirm total count includes both `contract/`, `unit/`, and `premium/` directories
- [X] T024 [P] Run quickstart.md smoke tests against locally running backend: promote a test user to premium, fire all three `/premium/*` endpoints, inspect `hybrid_usage` table for cost records
- [X] T025 Set `OPENAI_API_KEY` Fly secret and deploy: `fly secrets set OPENAI_API_KEY="sk-..."` then `fly deploy`; verify `/premium/assessments`, `/premium/learning-path`, `/premium/usage` appear in production `/openapi.json`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — **BLOCKS all user stories**
- **US1 (Phase 3)**: Depends on Foundational only — no dependency on US2/US3
- **US2 (Phase 4)**: Depends on Foundational only — no dependency on US1/US3
- **US3 (Phase 5)**: Depends on Foundational only — reads `hybrid_usage` rows written by US1/US2 handlers, but the endpoint itself is independent of US1/US2 implementation
- **Polish (Phase 6)**: Depends on all desired user stories complete

### User Story Dependencies

- **US1 (P1)**: Can start after Phase 2 — independent
- **US2 (P2)**: Can start after Phase 2 — independent
- **US3 (P3)**: Can start after Phase 2 — the router has no runtime dependency on US1/US2, but meaningful test data requires at least one of them to be wired

### Within Each User Story

1. Write tests first → confirm they FAIL
2. Implement service function → implement router handler
3. Run story tests → confirm all pass
4. Confirm Phase 1 audit still passes

### Parallel Opportunities

- T002, T003, T004 (Phase 1) can all run in parallel after T001
- T010 stubs (Phase 2) can run in parallel with T005–T008
- After Phase 2 complete: T011 (US1 tests) and T015 (US2 tests) and T019 (US3 tests) can all be written in parallel
- T022, T023, T024 (Phase 6) can run in parallel

---

## Parallel Example: Phase 2 Foundational

```bash
# After T005 (ORM models) is done:
# These two can run in parallel (different files):
Task T006: "Create backend/app/models/premium.py"
Task T007: "Create backend/app/services/llm_service.py"

# After T007:
# These two can run in parallel:
Task T008: "Create backend/tests/premium/conftest.py"
Task T009: "Add include_router to backend/app/main.py"
```

## Parallel Example: User Stories (after Phase 2 complete)

```bash
# All three test files can be written in parallel:
Task T011: "Write test_assessments.py"        # US1
Task T015: "Write test_learning_path.py"       # US2
Task T019: "Write test_usage.py"               # US3
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001–T004)
2. Complete Phase 2: Foundational (T005–T010) ← CRITICAL gate
3. Write US1 tests T011 → confirm they FAIL
4. Implement T012 + T013
5. Run T014 → all green
6. **STOP and VALIDATE**: Run zero-LLM audit (T022), smoke-test grading endpoint
7. Deploy if ready

### Incremental Delivery

1. Setup + Foundational → working skeleton with empty premium routes
2. US1 complete → LLM grading live for premium users
3. US2 complete → adaptive path live (can develop in parallel with US1 if needed)
4. US3 complete → cost dashboard live
5. Polish → full audit, deploy, cost report

### Total Task Count: 25 tasks

| Phase | Tasks | Parallelizable |
|-------|-------|---------------|
| Phase 1: Setup | T001–T004 | T002, T003, T004 after T001 |
| Phase 2: Foundational | T005–T010 | T006–T008, T010 after T005 |
| Phase 3: US1 Grading | T011–T014 | T011 at start |
| Phase 4: US2 Learning Path | T015–T018 | T015 at start |
| Phase 5: US3 Usage | T019–T021 | T019 at start |
| Phase 6: Polish | T022–T025 | T022, T023, T024 in parallel |

---

## Notes

- `[P]` tasks operate on different files and have no incomplete dependencies
- Test tasks use `AsyncMock` — zero real OpenAI tokens consumed (SC-007)
- Every `require_premium` test asserts the mock LLM was **never called** (verifies gate fires before LLM)
- Phase 1 router files are never opened during any of these tasks
- Commit after each checkpoint (end of each Phase or story)
