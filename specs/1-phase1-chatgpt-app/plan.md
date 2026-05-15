# Implementation Plan: Phase 1 — ChatGPT App with Zero-Backend-LLM

**Branch**: `1-phase1-chatgpt-app` | **Date**: 2026-05-14
**Spec**: `specs/1-phase1-chatgpt-app/spec.md`

---

## Summary

Build a fully deterministic FastAPI backend (zero LLM inference) backed by Cloudflare
R2 for content storage and SQLite for progress/submissions. Expose 10 REST endpoints
consumed by a Custom GPT (ChatGPT App) that handles all tutoring intelligence.
The Custom GPT uses an OpenAPI Actions schema to call the backend; the system prompt
grounds it to only use retrieved content for answers.

---

## Technical Context

| Field | Value |
|-------|-------|
| Language/Version | Python 3.12 |
| Primary Dependencies | FastAPI 0.115+, Uvicorn, Pydantic v2, boto3, SQLAlchemy 2.0 async, aiosqlite, rank_bm25, openai-agents, httpx |
| Storage | Cloudflare R2 (content) + SQLite (progress/submissions) |
| Testing | pytest + httpx AsyncClient (contract tests) |
| Target Platform | Linux server (Fly.io free tier) — Docker container |
| Performance Goals | p95 < 500 ms for all endpoints under single-user demo load |
| Constraints | ZERO LLM API calls in backend; ChatGPT App must reach backend via HTTPS |
| Scale/Scope | Hackathon demo; 1–10 concurrent users; 10 chapters, 10 quizzes |
| Frontend | OpenAI Agents SDK — Python async agent with @function_tool per backend endpoint |

---

## Constitution Check

*GATE: Must pass before implementation. Re-checked after design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Zero-Backend-LLM Enforcement | ✅ PASS | No LLM library imported. BM25 search is pure-Python. |
| II. Deterministic Backend | ✅ PASS | All endpoints rule-based. BM25 is deterministic. SQLite grading. |
| III. Six Required Features | ✅ PASS | All 6 features covered across 10 endpoints. |
| IV. Dual-Frontend Separation | ✅ PASS | `backend/` and `chatgpt-app/` are separate directories. |
| V. Content Storage on Cloudflare R2 | ✅ PASS | boto3 + R2; seed script pre-loads content. |
| VI. Spec-Driven Development | ✅ PASS | spec.md → plan.md → tasks.md workflow followed. |
| VII. No Secrets in Code | ✅ PASS | All keys in `.env`; `.env.example` committed. |

**Gate result: ALL PASS — implementation may proceed.**

---

## Project Structure

### Documentation (this feature)

```text
specs/1-phase1-chatgpt-app/
├── spec.md              ✅ written
├── plan.md              ✅ this file
├── research.md          ✅ written
├── data-model.md        ✅ written
├── quickstart.md        ✅ written
├── contracts/
│   └── openapi.yaml     ✅ written
├── checklists/
│   └── requirements.md  ✅ written
└── tasks.md             ⏳ next (/sp.tasks command)
```

### Source Code (repository root)

```text
backend/
├── app/
│   ├── main.py                    # FastAPI app init, routers, startup hooks
│   ├── core/
│   │   └── config.py              # Settings via pydantic-settings + .env
│   ├── routers/
│   │   ├── chapters.py            # GET /chapters, /chapters/{id}, /next, /previous
│   │   ├── quizzes.py             # GET /quizzes/{chapter_id}, POST /quizzes/{id}/submit
│   │   ├── progress.py            # GET/PUT /progress/{user_id}
│   │   ├── search.py              # GET /search
│   │   └── access.py              # GET /access/check
│   ├── services/
│   │   ├── r2_service.py          # boto3 client; get_chapter(), get_quiz(), list_chapters()
│   │   ├── search_service.py      # BM25 index build + query
│   │   └── db_service.py          # SQLAlchemy async session factory
│   ├── models/
│   │   ├── chapter.py             # Pydantic schemas: Chapter, ChapterMeta
│   │   ├── quiz.py                # Pydantic schemas: Quiz, QuizSubmitRequest, QuizResult
│   │   ├── progress.py            # Pydantic schemas: StudentProgress, ProgressUpdateRequest
│   │   └── access.py              # Pydantic schemas: AccessCheckResult
│   └── db/
│       ├── database.py            # async engine + session + create_all()
│       └── models.py              # SQLAlchemy ORM: User, StudentProgress, QuizSubmission
├── scripts/
│   ├── seed_content.py            # Upload chapters + quizzes to R2
│   └── verify_seed.py             # Verify all content uploaded
├── content/
│   ├── chapters/                  # ch-001.json … ch-010.json (authored locally)
│   └── quizzes/                   # quiz-001.json … quiz-010.json
├── tests/
│   ├── contract/
│   │   └── test_api_contract.py   # httpx AsyncClient against all endpoints
│   └── unit/
│       └── test_grading.py        # Quiz grading determinism (100 runs)
├── Dockerfile
├── fly.toml
├── requirements.txt
├── .env.example
└── README.md

agent/
├── main.py                        # Async CLI conversation loop (multi-turn via to_input_list())
├── tutor_agent.py                 # Agent definition: instructions, model, all 10 tools
├── client/
│   └── backend.py                 # httpx AsyncClient wrapper — base URL + X-API-Key header
├── tools/
│   ├── content.py                 # @function_tool: get_chapter, list_chapters
│   ├── navigation.py              # @function_tool: get_next_chapter, get_previous_chapter
│   ├── search.py                  # @function_tool: search_content
│   ├── quiz.py                    # @function_tool: get_quiz, submit_quiz
│   ├── progress.py                # @function_tool: get_progress, update_progress
│   └── access.py                  # @function_tool: check_access
├── context.py                     # TutoringContext dataclass (user_id, current_chapter_id)
├── system_prompt.md               # Tutor persona + grounding instructions
├── requirements.txt               # openai-agents, httpx, python-dotenv
└── .env.example                   # OPENAI_API_KEY, BACKEND_URL, BACKEND_API_KEY
```

**Structure Decision**: Web application (Option 2) — `backend/` for FastAPI API,
`chatgpt-app/` for GPT configuration files. No shared code between them; the GPT
consumes the backend only via HTTP.

---

## Phase 0: Research Findings Summary

See `research.md` for full details. Key decisions:

| Decision | Choice | Key Reason |
|----------|--------|-----------|
| Search | BM25 (rank_bm25) | Zero LLM inference; deterministic; pure-Python |
| R2 client | boto3 (S3-compatible) | Battle-tested; built-in retries |
| Progress DB | SQLite + SQLAlchemy async | Zero infrastructure; one-line migration to Postgres |
| User identity | UUID generated at agent startup; injected via RunContextWrapper | No OAuth needed; consistent across session |
| Deployment | Fly.io free tier | Free HTTPS; Docker-based |
| Frontend | OpenAI Agents SDK (Python) | API key only — no ChatGPT Plus needed; full code control |

---

## Phase 1: Design Decisions

### API Design

10 endpoints covering all 6 required features:

| Endpoint | Feature | Method |
|----------|---------|--------|
| `GET /chapters` | Navigation (course map) | GET |
| `GET /chapters/{id}` | Content Delivery | GET |
| `GET /chapters/{id}/next` | Navigation | GET |
| `GET /chapters/{id}/previous` | Navigation | GET |
| `GET /search` | Grounded Q&A | GET |
| `GET /quizzes/{chapter_id}` | Quizzes | GET |
| `POST /quizzes/{quiz_id}/submit` | Quizzes | POST |
| `GET /progress/{user_id}` | Progress Tracking | GET |
| `PUT /progress/{user_id}` | Progress Tracking | PUT |
| `GET /access/check` | Freemium Gate | GET |

Full OpenAPI contract: `contracts/openapi.yaml`

### Search Architecture

```
Startup:
  R2 → load all chapters → chunk into ~200-word sections
  → build BM25 index in memory (rank_bm25)

Query time:
  tokenise(q) → BM25.get_top_n(q, sections, n=3)
  → return [{id, chapter_id, text, score}]

Zero LLM calls at any point. ✅
```

### Data Flow (Content Delivery)

```
ChatGPT                    Backend                  Cloudflare R2
   │                          │                           │
   │  GET /chapters/ch-001    │                           │
   │ ─────────────────────── ▶│                           │
   │                          │  get_object(ch-001.json)  │
   │                          │ ─────────────────────── ▶│
   │                          │     chapter JSON          │
   │                          │ ◀─────────────────────── │
   │    chapter JSON           │                           │
   │ ◀─────────────────────── │                           │
   │                          │                           │
   │ [ChatGPT explains the content to student — NO backend LLM]
```

### Agent Architecture (OpenAI Agents SDK)

```python
# agent/context.py
@dataclass
class TutoringContext:
    user_id: str                       # UUID, generated at session start
    current_chapter_id: str | None = None

# agent/tools/content.py
@function_tool
async def get_chapter(wrapper: RunContextWrapper[TutoringContext],
                      chapter_id: str) -> dict:
    """Retrieve full chapter content from the course backend."""
    return await BackendClient().get(f"/chapters/{chapter_id}",
                                     user_id=wrapper.context.user_id)

# agent/tutor_agent.py
tutor = Agent(
    name="Cloud-Native Python Tutor",
    instructions=open("system_prompt.md").read(),
    model="gpt-4o",
    tools=[get_chapter, list_chapters, get_next_chapter, get_previous_chapter,
           search_content, get_quiz, submit_quiz,
           get_progress, update_progress, check_access]
)

# agent/main.py — multi-turn conversation loop
ctx = TutoringContext(user_id=str(uuid4()))
messages = []
while True:
    user_input = input("You: ")
    send = messages + [{"role": "user", "content": user_input}] if messages else user_input
    result = await Runner.run(tutor, send, context=ctx)
    print(f"Tutor: {result.final_output}")
    messages = result.to_input_list()
```

The `system_prompt.md` instructs the agent to:
1. ALWAYS call the appropriate tool before answering course questions
2. NEVER use training knowledge as the sole source — only retrieved content
3. Present quiz questions one at a time; collect all answers before submitting
4. Call `check_access` before fetching any chapter content
5. Call `update_progress` after the student confirms completing a chapter

---

## Complexity Tracking

No constitution violations. No complexity justification required.

---

## Risks & Follow-ups

1. **Content authoring** — 10 chapters + 10 quizzes for Cloud-Native Python must be
   written before integration testing. This is a team deliverable, not a code task.
   Estimate: 1–2 days.

2. **ChatGPT App public availability** — Custom GPTs require publishing to "Anyone
   with the link" for the Actions to work in production. Ensure the team's OpenAI
   account supports this (requires ChatGPT Plus/Team).

3. **Fly.io cold starts** — Free tier Fly.io machines sleep after inactivity.
   Add a `/health` endpoint and configure minimum scale to 1 for demo day.
