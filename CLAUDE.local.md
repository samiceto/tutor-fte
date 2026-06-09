# Course Companion FTE — Agent Context

Auto-generated from feature plans. Last updated: 2026-05-15

## Active Technologies

- **Python 3.12** — backend language
- **FastAPI 0.115+** — HTTP API framework (L3 layer)
- **Pydantic v2** — request/response validation
- **Uvicorn** — ASGI server
- **boto3** — Cloudflare R2 (S3-compatible) client
- **SQLAlchemy 2.0 async + aiosqlite** — SQLite ORM (progress, submissions, hybrid_usage)
- **rank_bm25** — in-memory BM25 search index (zero LLM)
- **openai>=1.30.0** — LLM client for Phase 2 hybrid features (premium routes ONLY)
- **pytest + httpx AsyncClient** — contract and unit tests
- **openai-agents** — Agents SDK for Python tutoring agent frontend
- **httpx** — async HTTP client used in BackendClient (agent → backend calls)
- **Fly.io** — backend deployment (Docker, HTTPS)
- **Cloudflare R2** — content and quiz storage

## Project Structure

```text
backend/          FastAPI backend
  app/
    routers/      chapters, quizzes, progress, search, access   ← Phase 1 (zero-LLM)
                  premium_assessments, premium_learning_path, premium_usage  ← Phase 2
    services/     r2_service, search_service, db_service        ← Phase 1
                  llm_service                                   ← Phase 2
    models/       Pydantic schemas (phase 1) + premium.py       ← Phase 2
    db/           SQLAlchemy ORM (+ HybridUsage, AssessmentSubmission models)
  scripts/        seed_content.py, verify_seed.py
  content/        chapters/*.json, quizzes/*.json (authored locally)
  tests/
    contract/     Phase 1 contract tests
    unit/         Phase 1 unit tests
    premium/      Phase 2 tests (LLM mocked — zero real tokens in CI)

agent/            OpenAI Agents SDK frontend
  main.py           async CLI conversation loop (multi-turn)
  tutor_agent.py    Agent definition (add premium tools for Phase 2)
  client/backend.py httpx BackendClient (X-API-Key auth)
  tools/            @function_tool per backend endpoint group
  context.py        TutoringContext dataclass (user_id)

specs/            SDD artifacts
  1-phase1-chatgpt-app/
    spec.md, plan.md, research.md, data-model.md, quickstart.md, contracts/openapi.yaml
  2-phase2-hybrid-intelligence/
    spec.md, plan.md, research.md, data-model.md, quickstart.md, contracts/openapi.yaml
```

## Critical Rules (Phase 1 — unchanged)

- Phase 1 routers (`chapters`, `quizzes`, `progress`, `search`, `access`) MUST have ZERO LLM calls
- All quiz `answer_key` fields MUST be stripped from API responses
- BM25 index built in memory at startup; no LLM at search time
- User identity passed as `X-User-ID` header
- All secrets in `.env`; `.env.example` committed

## Critical Rules (Phase 2)

- LLM calls ONLY in `backend/app/services/llm_service.py` (called from `/premium/*` routers)
- Every hybrid handler MUST call `Depends(require_premium)` as first dependency
- Every successful LLM call MUST write a `HybridUsage` row before returning the response
- OpenAI client MUST be mocked in all CI tests — zero real tokens consumed during `pytest`
- `OPENAI_API_KEY` loaded via `pydantic_settings`; never hardcoded

## Zero-LLM Audit (Phase 1 routes)

```bash
grep -r "openai\|anthropic\|together" \
  backend/app/routers/chapters.py \
  backend/app/routers/quizzes.py \
  backend/app/routers/progress.py \
  backend/app/routers/search.py \
  backend/app/routers/access.py
# Must return nothing (empty = pass)
```

## Commands

```bash
# Start backend
cd backend && uvicorn app.main:app --reload --port 8000

# Seed R2 content
cd backend && python scripts/seed_content.py

# Run Phase 1 tests only
cd backend && pytest tests/contract/ tests/unit/ -v

# Run Phase 2 tests only (LLM mocked — no real tokens)
cd backend && pytest tests/premium/ -v

# Run all tests
cd backend && pytest tests/ -v

# Deploy (set OPENAI_API_KEY secret first for Phase 2)
fly secrets set OPENAI_API_KEY="sk-..."
fly deploy
```

## Code Style

- Python: snake_case functions/variables, PascalCase Pydantic models
- All endpoints return `application/json`
- HTTP status codes: 200 OK, 403 premium required, 404 not found, 422 validation error,
  503 LLM unavailable / R2 unavailable
- Async handlers only (`async def`)

## Phase 3 Technologies (New)

- **Next.js 14** — App Router; React Server Components by default; `webapp/` directory
- **TypeScript 5** — all frontend code
- **Tailwind CSS + shadcn/ui** — utility styling + accessible component library
- **react-markdown + remark-gfm** — renders chapter Markdown content
- **Vercel** — Next.js deployment (separate from Fly.io backend)

## Phase 3 Project Structure

```text
webapp/              Next.js LMS web app
  app/               App Router pages (RSC by default)
    page.tsx         Chapter listing home
    chapters/[id]/   Chapter reader + quiz
    dashboard/       Progress dashboard
    admin/           Admin cost dashboard
  components/        React components by domain
  context/           SessionContext (userId, userTier)
  lib/               api.ts (fetch wrapper), session.ts, types.ts

specs/
  3-phase3-web-app/
    spec.md, plan.md, research.md, data-model.md, quickstart.md
    contracts/api-mapping.md
```

## Phase 3 Critical Rules

- `BACKEND_API_KEY` MUST be server-only (no `NEXT_PUBLIC_` prefix); never in browser bundle
- All LLM calls go through backend `/premium/*` routes — zero `openai` imports in `webapp/`
- RSC for data fetching; Client Components only for user interactions
- `NEXT_PUBLIC_BACKEND_URL` controls which backend the webapp calls

## Recent Changes

- **2026-05-15**: Phase 3 plan complete — spec, data model, API mapping, research,
  quickstart written. `webapp/` Next.js app. 2 minor backend CORS additions.
- **2026-05-15**: Phase 2 plan complete — spec, data model, OpenAPI contracts, research,
  quickstart all written for Hybrid Intelligence. 3 new endpoints. 2 new DB tables.
- **2026-05-14**: Phase 1 plan complete — spec, data model, OpenAPI contracts, research,
  quickstart all written. 10 endpoints defined.
- **2026-05-14**: Frontend switched from Custom GPT to OpenAI Agents SDK — no ChatGPT
  Plus needed. agent/ directory with BackendClient + 6 tool files + tutor_agent.py.

<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
