---
id: "002"
title: "Phase 1 ChatGPT App Architecture Plan"
stage: plan
date: 2026-05-14
surface: agent
model: claude-sonnet-4-6
feature: 1-phase1-chatgpt-app
branch: 1-phase1-chatgpt-app
user: Sami Ullah
command: /sp.plan
labels: ["plan", "phase1", "fastapi", "cloudflare-r2", "bm25", "sqlite", "custom-gpt"]
links:
  spec: specs/1-phase1-chatgpt-app/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/1-phase1-chatgpt-app/plan.md
  - specs/1-phase1-chatgpt-app/research.md
  - specs/1-phase1-chatgpt-app/data-model.md
  - specs/1-phase1-chatgpt-app/quickstart.md
  - specs/1-phase1-chatgpt-app/contracts/openapi.yaml
  - CLAUDE.local.md
tests:
  - null
---

## Prompt

for step 1 (create plan for step 1)

## Response snapshot

Generated complete Phase 1 implementation plan with all Phase 0 and Phase 1 artifacts:

**research.md** — 7 architectural decisions:
- Custom GPT with Actions (OpenAPI 3.1.0) for ChatGPT App frontend
- FastAPI 0.115 + Python 3.12 for backend
- boto3 for Cloudflare R2 integration
- SQLite + SQLAlchemy 2.0 async for progress/submissions
- BM25 (rank_bm25) for zero-LLM search
- X-User-ID header for user identity (no OAuth Phase 1)
- Fly.io for HTTPS deployment

**data-model.md** — full schema for R2 objects (Chapter, Quiz, SearchIndex) and
SQLite tables (users, student_progress, quiz_submissions). Validation rules table.

**contracts/openapi.yaml** — complete OpenAPI 3.1.0 schema for all 10 endpoints
covering all 6 required Phase 1 features. Includes answer_key stripping rule.

**quickstart.md** — step-by-step: install → configure → seed R2 → start → deploy
to Fly.io → configure Custom GPT → validate end-to-end + zero-LLM audit commands.

**plan.md** — architecture summary, constitution check (all 7 principles PASS),
project directory structure, data flow diagrams, risk list.

**CLAUDE.local.md** — agent context file with active technologies, critical rules,
commands, and code style for this project.

Constitution Check: ALL 7 PRINCIPLES PASS. No violations.

## Outcome

- ✅ Impact: Full Phase 1 architecture defined — ready for task generation
- 🧪 Tests: contract tests (httpx AsyncClient) + unit test (grading determinism)
  identified; not yet written
- 📁 Files: 6 new files created across specs/1-phase1-chatgpt-app/ and root
- 🔁 Next prompts: `/sp.tasks` to generate implementation task list
- 🧠 Reflection: BM25 is the right search choice — avoids the "embedding at query
  time = LLM inference?" ambiguity. Custom GPT + Actions is simpler than OpenAI
  Agents SDK for Phase 1; SDK is deferred to Phase 2 as the hackathon specifies.

## Evaluation notes (flywheel)

- Failure modes observed: Research agents couldn't access web (no WebSearch permission);
  proceeded with internal knowledge — results are solid but OpenAI Actions limits
  should be verified when publishing the Custom GPT
- Graders run and results (PASS/FAIL): Constitution Check — all 7 principles PASS
- Prompt variant (if applicable): "for step 1" (minimal, inferred from context)
- Next experiment: Verify BM25 relevance quality on Cloud-Native Python vocabulary
  during content seeding phase
