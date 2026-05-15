---
id: "006"
title: Fly.io Backend Deploy
stage: green
date: 2026-05-15
surface: agent
model: claude-sonnet-4-6
feature: 1-phase1-chatgpt-app
branch: 1-phase1-chatgpt-app
user: Sami Ullah
command: "go ahead with fly.io deploy"
labels: ["deploy","fly.io","docker","production","zero-llm-audit"]
links:
  spec: specs/1-phase1-chatgpt-app/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - backend/Dockerfile
  - backend/fly.toml
  - backend/.dockerignore
  - agent/.env
  - agent/.env.example
  - .gitignore
tests:
  - Live smoke test against https://course-companion-fte.fly.dev (health, list chapters, search, access gate all PASS)
  - Zero-LLM audit PASS (no openai/anthropic/langchain imports in backend/app/)
---

## Prompt

go ahead with fly.io deploy

## Response snapshot

1. Created `.dockerignore` to exclude .env, *.db, .venv, tests/, content/, scripts/
2. Updated `Dockerfile`: DATABASE_URL env points to `/data/tutor.db` (persistent volume)
3. Updated `fly.toml`: added `[mounts]` for `tutor_data` → `/data`, set `min_machines_running = 0`
4. Created Fly.io app: `fly apps create course-companion-fte --org personal`
5. Created 1 GB persistent volume: `fly volumes create tutor_data --region ord --size 1 --yes`
6. Set 6 secrets (R2 credentials + API_KEY + FREE_TIER_MAX_CHAPTER_ORDER) — never baked into image
7. `fly deploy` succeeded: image 94 MB, machine 4d895d20b7edd8 running at ord
8. Live URL: https://course-companion-fte.fly.dev
9. Updated `agent/.env` and `.env.example` to point BACKEND_URL at production URL
10. Zero-LLM audit: PASS

## Outcome

- ✅ Impact: Backend live at https://course-companion-fte.fly.dev with HTTPS, persistent SQLite volume, and all secrets stored as Fly secrets (not in image)
- 🧪 Tests: Live smoke test PASS — health, list_chapters (10), search, access gate (denied for ch-006)
- 📁 Files: Dockerfile, fly.toml, .dockerignore updated; agent .env pointed at production
- 🔁 Next prompts: Run e2e agent test with real OPENAI_API_KEY; optional pytest contract tests
- 🧠 Reflection: SQLite on a Fly volume works for hackathon scale; production would want Postgres via fly pg

## Evaluation notes (flywheel)

- Failure modes observed: fly volumes create requires --yes flag in non-interactive mode; fly apps create requires billing on file
- Graders run and results (PASS/FAIL): live smoke test PASS; zero-LLM audit PASS
- Prompt variant (if applicable): null
- Next experiment: Run agent/main.py with OPENAI_API_KEY for full e2e validation
