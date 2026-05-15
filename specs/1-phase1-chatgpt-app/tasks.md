---
description: "Task list for Phase 1 — ChatGPT App with Zero-Backend-LLM"
---

# Tasks: Phase 1 — ChatGPT App with Zero-Backend-LLM

**Input**: Design documents from `specs/1-phase1-chatgpt-app/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/openapi.yaml ✅

**Tests**: Contract tests and one determinism unit test are included (grading correctness
is critical to the Zero-Backend-LLM architecture).

**Organization**: Tasks grouped by user story to enable independent implementation and
testing of each story. US1–US3 (P1) can be parallelised once Foundational phase is done.

---

## Phase 1: Setup

**Purpose**: Project skeleton, dependencies, environment, and Docker config.

- [x] T001 Create directory structure: `backend/app/core/`, `backend/app/routers/`, `backend/app/services/`, `backend/app/models/`, `backend/app/db/`, `backend/scripts/`, `backend/content/chapters/`, `backend/content/quizzes/`, `backend/tests/contract/`, `backend/tests/unit/`, `chatgpt-app/`
- [x] T002 Create `backend/requirements.txt` with: fastapi>=0.115, uvicorn[standard], pydantic-settings, boto3, sqlalchemy[asyncio]>=2.0, aiosqlite, rank-bm25, httpx, pytest, pytest-asyncio
- [x] T003 [P] Create `backend/.env.example` with all required vars: `R2_ENDPOINT_URL`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `DATABASE_URL=sqlite+aiosqlite:///./tutor.db`, `API_KEY=changeme`, `FREE_TIER_MAX_CHAPTER_ORDER=5`
- [x] T004 [P] Create `backend/Dockerfile`: python:3.12-slim base, copy requirements, pip install, expose 8000, CMD uvicorn
- [x] T005 [P] Create `backend/fly.toml`: app name `course-companion`, internal port 8000, auto stop/start enabled

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared infrastructure all user stories depend on. No user story tasks start
until this phase is complete.

**⚠️ CRITICAL**: T006–T016 must all complete before any Phase 3+ work begins.

- [x] T006 Create `backend/app/core/config.py`: `Settings` class using `pydantic-settings` reading all env vars from `.env.example`; expose a module-level `settings` singleton
- [x] T007 [P] Create `backend/app/db/models.py`: SQLAlchemy ORM `Base` + three tables — `User(user_id PK, tier, created_at)`, `StudentProgress(user_id FK, chapter_id, completed_at, PK=(user_id,chapter_id))`, `QuizSubmission(id AI PK, quiz_id, user_id FK, answers JSON, score INT, graded_at)`
- [x] T008 [P] Create `backend/app/db/database.py`: async `create_engine`, `AsyncSessionLocal` factory, `get_db()` dependency, `init_db()` coroutine that calls `create_all`
- [x] T009 Create `backend/app/services/r2_service.py`: boto3 S3 client configured from `settings`; implement `get_chapter(chapter_id) → dict`, `list_chapters() → list[dict]`, `get_quiz(chapter_id) → dict`, `get_search_index() → dict`; raise HTTP 503 on boto3 errors, HTTP 404 on NoSuchKey
- [x] T010 Create `backend/app/services/search_service.py`: `SearchService` class with `build_index(sections: list[dict])` (constructs BM25Okapi from rank_bm25) and `query(q: str, limit: int) → list[dict]`; index stored as instance attribute (no LLM calls)
- [x] T011 [P] Create `backend/app/services/db_service.py`: async functions — `upsert_user(db, user_id, tier)`, `get_progress(db, user_id) → dict`, `mark_chapter_complete(db, user_id, chapter_id)`, `save_submission(db, quiz_id, user_id, answers, score)`, `get_best_score(db, user_id, quiz_id) → int|None`, `compute_streak(db, user_id) → int`
- [x] T012 Create `backend/content/chapters/ch-001.json` through `ch-010.json`: Cloud-Native Python course chapters covering — ch-001: Containers vs VMs, ch-002: Docker Basics, ch-003: Dockerfile & Layers, ch-004: Docker Compose, ch-005: Intro to Kubernetes, ch-006: Pods & Deployments, ch-007: Services & Networking, ch-008: ConfigMaps & Secrets, ch-009: FastAPI on Kubernetes, ch-010: CI/CD Pipelines. Each file follows the Chapter schema from `data-model.md`; ch-001–005 tier=free, ch-006–010 tier=premium
- [x] T013 [P] Create `backend/content/quizzes/quiz-001.json` through `quiz-010.json`: 5 multiple-choice questions per quiz, answer_key included, passing_score=70; questions must test comprehension of matching chapter content
- [x] T014 Create `backend/scripts/seed_content.py`: reads all `content/chapters/*.json` and `content/quizzes/*.json`, uploads to R2 under `chapters/` and `quizzes/` prefixes; also chunks each chapter into ~200-word sections, writes `embeddings/search-index.json` to R2
- [x] T015 [P] Create `backend/scripts/verify_seed.py`: lists all objects in R2 bucket, asserts 10 chapters + 10 quizzes + 1 search-index present; prints ✅ or ❌ for each
- [x] T016 Create `backend/app/main.py`: FastAPI app, `X-API-Key` auth dependency (reads `settings.API_KEY`, raises HTTP 401 on mismatch), lifespan handler that calls `init_db()` + loads search index from R2 + builds BM25 index; register all 5 routers (chapters, quizzes, progress, search, access); add `GET /health` returning `{"status": "ok"}`

**Checkpoint**: Run `uvicorn app.main:app --reload` from `backend/` — server starts, `/health` returns 200, `/docs` shows all routes. ✅

---

## Phase 3: User Story 1 — Content Delivery (Priority: P1) 🎯 MVP

**Goal**: Student can request any chapter and receive its full content from R2.

**Independent Test**: `curl -H "X-API-Key: $API_KEY" -H "X-User-ID: u1" http://localhost:8000/chapters/ch-001` returns the full chapter JSON with `content` field populated from R2.

### Implementation for User Story 1

- [x] T017 [P] [US1] Create `backend/app/models/chapter.py`: Pydantic models `Chapter` (all fields from data-model.md including `content`) and `ChapterMeta` (no `content` field); both with validators matching the Chapter schema
- [x] T018 [US1] Create `backend/app/routers/chapters.py`: implement `GET /chapters` (calls `r2_service.list_chapters()`, returns `{"chapters": [ChapterMeta, ...]}` ordered by `order` field) and `GET /chapters/{chapter_id}` (calls `r2_service.get_chapter()`, returns `Chapter`); include `X-User-ID` header dependency on both
- [x] T019 [US1] Register `chapters_router` in `backend/app/main.py` with prefix `/chapters`

**Checkpoint**: US1 fully functional — content delivery works end-to-end. ✅

---

## Phase 4: User Story 2 — Course Navigation (Priority: P1)

**Goal**: Student can navigate forward and backward through the course sequence.

**Independent Test**: `GET /chapters/ch-003/next` returns `ch-004` metadata. `GET /chapters/ch-010/next` returns `{"message": "course_complete", "chapter_id": "ch-010"}`.

### Implementation for User Story 2

- [x] T020 [P] [US2] Add `GET /chapters/{chapter_id}/next` to `backend/app/routers/chapters.py`: fetch chapter from R2, if `next_id` is null return `CourseComplete` schema, else fetch next chapter and return `ChapterMeta`
- [x] T021 [US2] Add `GET /chapters/{chapter_id}/previous` to `backend/app/routers/chapters.py`: fetch chapter from R2, if `previous_id` is null return HTTP 404 with message "Already at first chapter", else return `ChapterMeta`

**Checkpoint**: US1 + US2 both work independently. Navigate full course start to finish. ✅

---

## Phase 5: User Story 3 — Grounded Q&A (Priority: P1)

**Goal**: Student's questions are answered using BM25-retrieved course sections only — no hallucination.

**Independent Test**: `GET /search?q=docker+container&limit=3` returns 3 sections from chapter content with BM25 scores. Empty query returns HTTP 422.

### Implementation for User Story 3

- [x] T022 [P] [US3] Create `backend/app/models/search.py`: Pydantic models `SearchSection(id, chapter_id, text, score)` and `SearchResult(sections: list[SearchSection], query: str)`
- [x] T023 [US3] Create `backend/app/routers/search.py`: `GET /search` with query params `q` (required, min_length=1) and `limit` (optional, default=3, max=10); calls `search_service.query(q, limit)`; raises HTTP 422 if `q` is empty
- [x] T024 [US3] Register `search_router` in `backend/app/main.py` with prefix `/search`

**Checkpoint**: US1, US2, US3 all work independently. Q&A returns grounded content. ✅

---

## Phase 6: User Story 4 — Rule-Based Quizzes (Priority: P2)

**Goal**: Student takes a quiz; backend grades it deterministically from the answer key.

**Independent Test**: `GET /quizzes/ch-001` returns 5 questions with no `answer_key` field. `POST /quizzes/quiz-001/submit` with correct answers returns score=100, passed=true. Same answers always return same score.

### Tests for User Story 4 ⚠️

> **NOTE**: Write the determinism test FIRST, ensure it FAILS before implementation.

- [x] T025 [P] [US4] Create `backend/tests/unit/test_grading.py`: test that submitting identical answers to `POST /quizzes/{quiz_id}/submit` 100 times always returns the same `score` (determinism assertion); test that `answer_key` is never present in `GET /quizzes/{chapter_id}` response

### Implementation for User Story 4

- [x] T026 [P] [US4] Create `backend/app/models/quiz.py`: Pydantic models `QuizQuestion(index, text, options)`, `Quiz(id, chapter_id, questions, passing_score)` with `answer_key` excluded from serialisation, `QuizSubmitRequest(user_id, answers)`, `QuizResult(quiz_id, user_id, score, passed, correct_answers, graded_at)`
- [x] T027 [US4] Create `backend/app/routers/quizzes.py`: `GET /quizzes/{chapter_id}` — loads quiz from R2 via `r2_service.get_quiz()`, strips `answer_key` before returning `Quiz` response; `POST /quizzes/{quiz_id}/submit` — loads quiz from R2, validates `len(answers) == len(questions)` (HTTP 422 if not), grades by comparing each answer to `answer_key[i]`, computes score as percentage, saves to `quiz_submissions` via `db_service.save_submission()`, returns `QuizResult`
- [x] T028 [US4] Register `quizzes_router` in `backend/app/main.py` with prefix `/quizzes`

**Checkpoint**: Quizzes work end-to-end. Grading is deterministic. answer_key never exposed. ✅

---

## Phase 7: User Story 5 — Progress Tracking (Priority: P2)

**Goal**: Student's chapter completions, quiz scores, and streak are persisted and retrievable.

**Independent Test**: `PUT /progress/u1 {"chapter_id": "ch-001"}` returns updated progress. `GET /progress/u1` returns `completed_chapters: ["ch-001"]`. Second identical PUT does not double-count.

### Implementation for User Story 5

- [x] T029 [P] [US5] Create `backend/app/models/progress.py`: Pydantic models `StudentProgress(user_id, completed_chapters, quiz_scores, streak_days, last_active_date, total_chapters)` and `ProgressUpdateRequest(chapter_id)`
- [x] T030 [US5] Create `backend/app/routers/progress.py`: `GET /progress/{user_id}` — calls `db_service.get_progress()`; auto-creates user row via `upsert_user()` if not found; computes `total_chapters` from R2 chapter count; returns `StudentProgress`. `PUT /progress/{user_id}` — validates `chapter_id` exists in R2 (HTTP 422 if not), calls `db_service.mark_chapter_complete()` (idempotent upsert), calls `upsert_user()` if user not found, returns updated `StudentProgress`
- [x] T031 [US5] Register `progress_router` in `backend/app/main.py` with prefix `/progress`

**Checkpoint**: Progress persists across sessions. Streak computes correctly. Idempotent. ✅

---

## Phase 8: User Story 6 — Freemium Access Gate (Priority: P3)

**Goal**: Free-tier users (ch-001–005) are blocked from premium chapters (ch-006–010).

**Independent Test**: `GET /access/check?chapter_id=ch-006&user_id=u1` (user tier=free) returns `{"access": "denied"}`. Same call with tier=premium returns `{"access": "granted"}`.

### Implementation for User Story 6

- [x] T032 [P] [US6] Create `backend/app/models/access.py`: Pydantic model `AccessCheckResult(access: Literal["granted","denied"], user_id, chapter_id, tier, reason: str | None)`
- [x] T033 [US6] Create `backend/app/routers/access.py`: `GET /access/check` with query params `chapter_id` and `user_id`; loads chapter tier from R2; loads user tier from `db_service.upsert_user()` (creates free-tier user on first call); free users: denied if chapter tier=premium; premium users: always granted; returns `AccessCheckResult`
- [x] T034 [US6] Register `access_router` in `backend/app/main.py` with prefix `/access`

**Checkpoint**: All 6 user stories independently functional. Freemium gate blocks correctly. ✅

---

## Phase 9: OpenAI Agents SDK Frontend

**Goal**: Python agent that wraps the backend in `@function_tool`s and holds a
multi-turn tutoring conversation with the student.

**Independent Test**: Run `python agent/main.py`, type "Start the course" — agent calls
`get_chapter` tool, retrieves ch-001 from backend, explains the content to the student.

- [x] T035 [P] Create `agent/requirements.txt`: `openai-agents`, `httpx`, `python-dotenv`
- [x] T036 [P] Create `agent/.env.example`: `OPENAI_API_KEY=sk-...`, `BACKEND_URL=http://localhost:8000`, `BACKEND_API_KEY=changeme`
- [x] T037 Create `agent/context.py`: `TutoringContext` dataclass with `user_id: str` and `current_chapter_id: str | None = None`; used as `RunContextWrapper[TutoringContext]` in all tools
- [x] T038 Create `agent/client/backend.py`: `BackendClient` async class using `httpx.AsyncClient`; constructor reads `BACKEND_URL` and `BACKEND_API_KEY` from env; methods: `get(path, user_id)`, `post(path, user_id, body)`; sets `X-API-Key` and `X-User-ID` headers on every request; raises descriptive errors on non-2xx responses
- [x] T039 [P] Create `agent/tools/content.py`: two `@function_tool` async functions — `get_chapter(wrapper, chapter_id)` calls `GET /chapters/{chapter_id}`; `list_chapters(wrapper)` calls `GET /chapters`; both inject `user_id` from `wrapper.context`
- [x] T040 [P] Create `agent/tools/navigation.py`: `get_next_chapter(wrapper, chapter_id)` calls `GET /chapters/{chapter_id}/next`; `get_previous_chapter(wrapper, chapter_id)` calls `GET /chapters/{chapter_id}/previous`
- [x] T041 [P] Create `agent/tools/search.py`: `search_content(wrapper, query, limit)` calls `GET /search?q={query}&limit={limit}`; default limit=3
- [x] T042 [P] Create `agent/tools/quiz.py`: `get_quiz(wrapper, chapter_id)` calls `GET /quizzes/{chapter_id}`; `submit_quiz(wrapper, quiz_id, answers)` calls `POST /quizzes/{quiz_id}/submit` with `{"user_id": wrapper.context.user_id, "answers": answers}`
- [x] T043 [P] Create `agent/tools/progress.py`: `get_progress(wrapper)` calls `GET /progress/{user_id}`; `update_progress(wrapper, chapter_id)` calls `PUT /progress/{user_id}` with `{"chapter_id": chapter_id}`
- [x] T044 [P] Create `agent/tools/access.py`: `check_access(wrapper, chapter_id)` calls `GET /access/check?chapter_id={chapter_id}&user_id={user_id}`
- [x] T045 Create `agent/system_prompt.md`: tutor persona for Cloud-Native Python (Docker, Kubernetes, FastAPI); rules — ALWAYS call the matching tool before answering course questions; NEVER answer from training knowledge alone; call `check_access` before any chapter fetch; call `update_progress` after student confirms completing a chapter; present quiz questions one at a time; encourage retake if score < 70%
- [x] T046 Create `agent/tutor_agent.py`: import all 10 tools + `TutoringContext`; define `tutor = Agent(name="Cloud-Native Python Tutor", instructions=open("system_prompt.md").read(), model="gpt-4o", tools=[...all 10 tools...])`
- [x] T047 Create `agent/main.py`: async `main()` — generate UUID `user_id`, create `TutoringContext`, print welcome message; enter `while True` loop — `input("You: ")`, build message list using `result.to_input_list()` for multi-turn continuity, call `await Runner.run(tutor, send, context=ctx)`, print `result.final_output`; handle `KeyboardInterrupt` gracefully

**Checkpoint**: Full conversation flow — student asks a question, agent calls backend tool, explains content, takes a quiz, progress is tracked. ✅

---

## Phase 10: Polish & Cross-Cutting Concerns

**Purpose**: Contract tests, zero-LLM audit, documentation, deployment.

- [x] T048 [P] Create `backend/tests/contract/test_api_contract.py`: httpx AsyncClient tests for all 10 endpoints — assert status codes, response schema fields, `answer_key` absent from quiz response, HTTP 422 on empty search query, HTTP 404 on missing chapter, HTTP 401 on missing API key
- [x] T049 Run zero-LLM audit: `grep -r "openai\|anthropic\|together\|replicate\|litellm" backend/app/` — must return empty; `grep -r "api.openai.com\|api.anthropic.com" backend/app/` — must return empty. Document result in `backend/README.md`
- [x] T050 [P] Create `backend/README.md`: project overview, setup instructions (matches quickstart.md §1–4), environment variables table, API endpoint summary
- [x] T051 Deploy backend to Fly.io: `fly launch` + `fly secrets set` all env vars + `fly deploy`; confirm HTTPS URL resolves and `/health` returns 200; update `agent/.env.example` with deployed URL
- [x] T052 Run end-to-end validation: start `python agent/main.py` pointed at deployed backend; manually walk through all 6 feature flows from `specs/1-phase1-chatgpt-app/quickstart.md` §7
- [x] T053 [P] Run `pytest backend/tests/` and confirm all contract + unit tests pass

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — BLOCKS all user stories
- **US1 (Phase 3), US2 (Phase 4), US3 (Phase 5)**: All can start in parallel after Phase 2 ✅
- **US4 (Phase 6), US5 (Phase 7)**: Can start after Phase 2; may run in parallel with P1 stories
- **US6 (Phase 8)**: Can start after Phase 2; independent of other stories
- **Agents SDK Frontend (Phase 9)**: T035–T038 can start immediately (no backend needed); T039–T047 can start after US1 is done (need a working content endpoint to test tools)
- **Polish (Phase 10)**: Depends on all desired user stories being complete

### Within Each User Story

- Pydantic models → router implementation → router registration in main.py
- Test (T025) MUST be written and FAIL before quiz router implementation

### Parallel Opportunities

Within Phase 2 (once T006 exists):
- T007 and T008 can run in parallel (different files)
- T012 and T013 (content authoring) can run in parallel with T007–T011 (code)
- T014 depends on T012+T013 being done

Within P1 stories (after Phase 2 complete):
- T017 (US1 models), T022 (US3 models) can run in parallel
- T018 (US1 router) and T023 (US3 router) can run in parallel

---

## Summary

| Phase | Story | Tasks | Priority |
|-------|-------|-------|---------|
| 1: Setup | — | T001–T005 | — |
| 2: Foundational | — | T006–T016 | — |
| 3: Content Delivery | US1 | T017–T019 | P1 🎯 MVP |
| 4: Navigation | US2 | T020–T021 | P1 |
| 5: Grounded Q&A | US3 | T022–T024 | P1 |
| 6: Quizzes | US4 | T025–T028 | P2 |
| 7: Progress | US5 | T029–T031 | P2 |
| 8: Freemium Gate | US6 | T032–T034 | P3 |
| 9: Agents SDK Frontend | — | T035–T047 | — |
| 10: Polish | — | T048–T053 | — |
| **Total** | | **53 tasks** | |

**Parallel tasks**: T003, T004, T005, T007, T008, T011, T013, T015, T017, T020, T022, T025, T026, T029, T032, T035, T036, T039, T040, T041, T042, T043, T044, T048, T050, T053

---

## Implementation Strategy

### MVP (User Story 1 only — ~1 day)

1. Phase 1: Setup
2. Phase 2: Foundational (T006–T016) — including content authoring for ch-001 only
3. Phase 3: US1 (T017–T019)
4. **STOP**: `GET /chapters/ch-001` returns full content. Backend is live on Fly.io.

### Incremental Delivery

1. Setup + Foundational → server running, `/docs` live
2. Add US1 → content delivery working → **demo-able**
3. Add US2 → navigation working
4. Add US3 → Q&A working → **P1 complete (3 features)**
5. Add US4 → quizzes working
6. Add US5 → progress tracking working → **P2 complete**
7. Add US6 → freemium gate working → **all 6 features done**
8. Add ChatGPT App config → **Phase 1 fully complete**

### Parallel Team Strategy (2 developers)

After Foundational phase:
- **Dev A**: US1 (T017–T019) + US2 (T020–T021) + US3 (T022–T024)
- **Dev B**: Content authoring (T012–T013) + US4 (T025–T028) + US5 (T029–T031)
- After both finish: Dev A does US6, Dev B does ChatGPT App config

---

## Notes

- `[P]` tasks operate on different files with no incomplete dependencies — safe to parallelise
- `[USN]` label maps each task to a specific user story for traceability
- T012 + T013 (content authoring) are the highest-risk tasks for schedule — start early
- T039 (zero-LLM audit) is mandatory before claiming Phase 1 complete
- Content in `backend/content/` is version-controlled locally; R2 is populated by the seed script
