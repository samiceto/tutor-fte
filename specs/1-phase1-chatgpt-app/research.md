# Research: Phase 1 — ChatGPT App with Zero-Backend-LLM

**Branch**: `1-phase1-chatgpt-app` | **Date**: 2026-05-14

---

## Decision 1: ChatGPT App via OpenAI Agents SDK (Python)

**Decision**: Build the ChatGPT frontend as a **Python agent using the OpenAI Agents
SDK** (`openai-agents` package). Each backend endpoint becomes a `@function_tool`.
The agent runs in an async conversation loop, calling tools to retrieve data and
delegating all explanation/tutoring to GPT-4o.

**Rationale**:
- No ChatGPT Plus subscription required — only an OpenAI API key needed
- Full code control — agent is a Python program, not a UI-configured GPT
- `@function_tool` pattern maps cleanly to the 10 backend endpoints
- `result.to_input_list()` enables persistent multi-turn conversation
- `RunContextWrapper[TutoringContext]` injects `user_id` into every tool call
  without passing it as a visible parameter each time
- Aligns with the hackathon's "L4: OpenAI Agents SDK" architecture layer

**Key patterns used**:
```python
from agents import Agent, Runner, function_tool, RunContextWrapper

@function_tool
async def get_chapter(wrapper: RunContextWrapper[TutoringContext],
                      chapter_id: str) -> dict:
    """Get full chapter content."""
    return await backend_client.get(f"/chapters/{chapter_id}",
                                    user_id=wrapper.context.user_id)

tutor = Agent(
    name="Cloud-Native Python Tutor",
    instructions=open("system_prompt.md").read(),
    model="gpt-4o",
    tools=[get_chapter, list_chapters, ...]
)

result = await Runner.run(tutor, messages, context=ctx)
messages = result.to_input_list()   # multi-turn continuation
```

**Alternatives considered**:
- Custom GPT + GPT Builder Actions: requires ChatGPT Plus ($20/month) — rejected
- OpenAI Assistants API: older pattern, less ergonomic than Agents SDK — rejected
- Direct ChatGPT prompt with no tools: cannot call backend APIs — rejected

---

## Decision 2: Backend Framework — FastAPI (Python 3.12)

**Decision**: FastAPI 0.115+ with Python 3.12, Uvicorn ASGI server, Pydantic v2.

**Rationale**:
- Mandated by hackathon spec (L3 layer)
- Automatic OpenAPI docs at `/docs` for contract verification
- Pydantic v2 handles all validation (FR-012)
- Native async support for R2 calls

**Alternatives considered**: Flask (no async, no auto-validation) — rejected

---

## Decision 3: Content Storage — Cloudflare R2 via boto3

**Decision**: Store all chapter JSON, quiz JSON, and pre-computed embeddings in
Cloudflare R2 using **boto3** with S3-compatible endpoint.

**Configuration**:
```
R2_ENDPOINT_URL=https://<account-id>.r2.cloudflarestorage.com
R2_ACCESS_KEY_ID=<key>
R2_SECRET_ACCESS_KEY=<secret>
R2_BUCKET_NAME=course-companion
```

**Bucket layout**:
```
course-companion/
├── chapters/
│   ├── ch-001.json     # { id, title, content, order, tier, next_id, prev_id }
│   ├── ch-002.json
│   └── ...
├── quizzes/
│   ├── quiz-001.json   # { id, chapter_id, questions[], answer_key[] }
│   └── ...
└── embeddings/
    └── index.json      # pre-computed section embeddings for search
```

**Rationale**: R2 is mandated. boto3 is battle-tested with S3-compatible APIs.
Flat JSON files are simple to seed, read, and version-control offline.

**Alternatives considered**: CloudFlare SDK (unnecessary overhead), httpx direct
(reinventing retry logic) — both rejected

---

## Decision 4: Progress & Quiz Submissions Storage — SQLite (Hackathon)

**Decision**: Use **SQLite** (via `aiosqlite` + `SQLAlchemy 2.0` async) for
StudentProgress and QuizSubmission records.

**Rationale**:
- Zero infrastructure setup — file-based, no separate service
- Sufficient for hackathon demo and single-server deployment
- SQLAlchemy async makes migration to PostgreSQL a one-line change for Phase 3
- Progress and submissions are write-heavy but low-volume in demo context

**Migration path**: Replace `sqlite:///./tutor.db` with `postgresql+asyncpg://...`
in `DATABASE_URL` env var for Phase 3.

**Alternatives considered**:
- PostgreSQL: production-grade but requires Docker/managed service setup — deferred
  to Phase 3
- Redis: fast but no persistent query (no "show me my history") — rejected

---

## Decision 5: Search Strategy — BM25 Keyword Search (Zero LLM)

**Decision**: Use **BM25** (via `rank_bm25` library) over pre-chunked chapter
sections. Index built at startup from content loaded from R2.

**Rationale**:
- Fully deterministic — same query always returns same ranked results
- No neural network inference at all; satisfies Zero-Backend-LLM strictly
- `rank_bm25` is a pure-Python library with no external API calls
- Sufficient for a course companion where queries match course vocabulary

**Implementation**:
1. At startup: load all chapters from R2, split into ~200-word sections, build BM25 index in memory
2. At search time: tokenise query, rank sections, return top 3

**Pre-computed embeddings** (optional enhancement, not blocking):
- If semantic search is needed: pre-compute embeddings offline with
  `sentence-transformers` (local model, no API), store vectors in `embeddings/index.json` in R2
- At runtime: load vectors, embed query locally, cosine similarity — still no LLM API call

**Default for Phase 1**: BM25 only (simplest, fastest to implement).

**Alternatives considered**:
- OpenAI embeddings API at search time: **DISQUALIFICATION** — rejected
- FAISS: overkill for <1000 sections — rejected

---

## Decision 6: User Identity — User ID Header (No Auth)

**Decision**: User identity is provided by the ChatGPT App as a query parameter or
header (`X-User-ID`). No OAuth/SSO for Phase 1.

**Rationale**: The spec assumption states "student authentication/identity is provided
via a user ID passed by the ChatGPT App; full OAuth/SSO is out of scope for Phase 1."
The Custom GPT system prompt instructs ChatGPT to always pass a stable user identifier.

**Freemium enforcement**: User tier stored in SQLite `users` table
(`user_id TEXT, tier TEXT DEFAULT 'free'`). Seeded at first access.

**Alternatives considered**: JWT tokens (require auth server, out of scope Phase 1) — deferred

---

## Decision 7: Backend Deployment for Demo — Fly.io or ngrok

**Decision**: For hackathon demo, deploy backend to **Fly.io** (free tier, HTTPS by
default) OR use `ngrok` for local tunnelling.

**Rationale**: ChatGPT Actions require a publicly reachable HTTPS endpoint.
Fly.io provides `https://<app>.fly.dev` with a free tier and Docker-based deploy.

**Alternatives considered**:
- Render.com: also free-tier HTTPS — acceptable alternative
- ngrok: works for demos but URL changes on restart — acceptable for hackathon testing
