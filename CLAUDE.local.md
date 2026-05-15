# Course Companion FTE — Agent Context

Auto-generated from feature plans. Last updated: 2026-05-14

## Active Technologies

- **Python 3.12** — backend language
- **FastAPI 0.115+** — HTTP API framework (L3 layer)
- **Pydantic v2** — request/response validation
- **Uvicorn** — ASGI server
- **boto3** — Cloudflare R2 (S3-compatible) client
- **SQLAlchemy 2.0 async + aiosqlite** — SQLite ORM (progress, submissions)
- **rank_bm25** — in-memory BM25 search index (zero LLM)
- **pytest + httpx AsyncClient** — contract and unit tests
- **openai-agents** — Agents SDK for Python tutoring agent frontend
- **httpx** — async HTTP client used in BackendClient (agent → backend calls)
- **Fly.io** — backend deployment (Docker, HTTPS)
- **Cloudflare R2** — content and quiz storage

## Project Structure

```text
backend/          FastAPI backend (zero LLM inference)
  app/
    routers/      chapters, quizzes, progress, search, access
    services/     r2_service, search_service, db_service
    models/       Pydantic schemas
    db/           SQLAlchemy ORM
  scripts/        seed_content.py, verify_seed.py
  content/        chapters/*.json, quizzes/*.json (authored locally)
  tests/          contract/, unit/

agent/            OpenAI Agents SDK frontend
  main.py           async CLI conversation loop (multi-turn)
  tutor_agent.py    Agent definition with all 10 tools
  client/backend.py httpx BackendClient (X-API-Key auth)
  tools/            @function_tool per backend endpoint group
  context.py        TutoringContext dataclass (user_id)

specs/            SDD artifacts
  1-phase1-chatgpt-app/
    spec.md, plan.md, research.md, data-model.md, quickstart.md
    contracts/openapi.yaml
```

## Critical Rules (Phase 1)

- Backend MUST have ZERO LLM API calls — disqualification trigger
- All quiz answer_key fields MUST be stripped from API responses
- BM25 index is built in memory at startup; no LLM at search time
- User identity passed as `X-User-ID` header (no OAuth in Phase 1)
- All secrets in `.env`; `.env.example` committed

## Commands

```bash
# Start backend
cd backend && uvicorn app.main:app --reload --port 8000

# Seed R2 content
cd backend && python scripts/seed_content.py

# Run tests
cd backend && pytest tests/

# Zero-LLM audit
grep -r "openai\|anthropic\|together" backend/app/   # must return nothing

# Deploy
fly deploy
```

## Code Style

- Python: snake_case functions/variables, PascalCase Pydantic models
- All endpoints return `application/json`
- HTTP status codes: 200 OK, 404 not found, 422 validation error, 503 R2 unavailable
- Async handlers only (`async def`)

## Recent Changes

- **2026-05-14**: Phase 1 plan complete — spec, data model, OpenAPI contracts, research,
  quickstart all written. 10 endpoints defined.
- **2026-05-14**: Frontend switched from Custom GPT to OpenAI Agents SDK — no ChatGPT
  Plus needed. agent/ directory with BackendClient + 6 tool files + tutor_agent.py.

<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
