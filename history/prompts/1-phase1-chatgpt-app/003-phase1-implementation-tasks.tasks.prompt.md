---
id: "003"
title: "Phase 1 Implementation Task List"
stage: tasks
date: 2026-05-14
surface: agent
model: claude-sonnet-4-6
feature: 1-phase1-chatgpt-app
branch: 1-phase1-chatgpt-app
user: Sami Ullah
command: /sp.tasks
labels: ["tasks", "phase1", "fastapi", "bm25", "sqlite", "custom-gpt", "cloudflare-r2"]
links:
  spec: specs/1-phase1-chatgpt-app/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/1-phase1-chatgpt-app/tasks.md
tests:
  - backend/tests/unit/test_grading.py
  - backend/tests/contract/test_api_contract.py
---

## Prompt

for step 1 (sp.tasks — generate tasks for step 1)

## Response snapshot

Generated `specs/1-phase1-chatgpt-app/tasks.md` with 43 tasks across 10 phases:

- Phase 1 Setup (T001–T005): project structure, requirements.txt, .env.example, Dockerfile, fly.toml
- Phase 2 Foundational (T006–T016): config, DB ORM, R2 service, BM25 search service,
  db_service CRUD, 10 chapters + 10 quizzes content authoring, seed script, main.py
- Phase 3 US1 (T017–T019): chapter Pydantic models + GET /chapters + GET /chapters/{id}
- Phase 4 US2 (T020–T021): GET /chapters/{id}/next + /previous
- Phase 5 US3 (T022–T024): search models + GET /search (BM25)
- Phase 6 US4 (T025–T028): quiz models + GET /quizzes + POST /quizzes/submit + determinism test
- Phase 7 US5 (T029–T031): progress models + GET/PUT /progress
- Phase 8 US6 (T032–T034): access models + GET /access/check
- Phase 9 ChatGPT App (T035–T037): system-prompt.md + openapi-actions.yaml + README
- Phase 10 Polish (T038–T043): contract tests + zero-LLM audit + deploy + e2e validation

20 tasks marked [P] (parallelisable). MVP = Phases 1–3 (~1 day).

## Outcome

- ✅ Impact: 43 immediately executable tasks covering all 6 Phase 1 features + deployment
- 🧪 Tests: test_grading.py (quiz determinism, T025) + test_api_contract.py (all 10 endpoints, T038)
- 📁 Files: specs/1-phase1-chatgpt-app/tasks.md created
- 🔁 Next prompts: Begin implementation with T001 (Setup phase); invoke /sp.implement or start coding
- 🧠 Reflection: Content authoring (T012–T013: 10 chapters + 10 quizzes) is the highest-risk
  task for schedule — it is a human deliverable that blocks the seed script and all integration
  testing. Start it in parallel with the code foundation.

## Evaluation notes (flywheel)

- Failure modes observed: None
- Graders run and results (PASS/FAIL): All 43 tasks follow required checklist format ✅
- Prompt variant (if applicable): "for step 1"
- Next experiment: N/A — proceed to implementation
