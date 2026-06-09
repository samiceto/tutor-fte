---
id: "005"
title: Phase 2 Hybrid Intelligence Tasks
stage: tasks
date: 2026-05-15
surface: agent
model: claude-sonnet-4-6
feature: 2-phase2-hybrid-intelligence
branch: 2-phase2-hybrid-intelligence
user: Sami Ullah
command: /sp.tasks
labels: ["tasks","phase2","hybrid-intelligence","llm-graded","adaptive-learning","premium"]
links:
  spec: specs/2-phase2-hybrid-intelligence/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/2-phase2-hybrid-intelligence/tasks.md
tests:
  - N/A
---

## Prompt

for step 2

## Response snapshot

Created `specs/2-phase2-hybrid-intelligence/tasks.md` with 25 tasks across 6 phases:

- Phase 1 (Setup, T001–T004): openai dependency, .env.example, config.py fields, test __init__.py
- Phase 2 (Foundational, T005–T010): HybridUsage + AssessmentSubmission ORM models, all 6
  Pydantic schemas in premium.py, llm_service.py skeleton (client + calc_cost + require_premium),
  test conftest.py with premium/free fixtures + mock_llm, empty router stubs + main.py registration
- Phase 3 (US1 LLM Grading, T011–T014): 8-case contract test suite, grade_assessment() service
  function, POST /{quiz_id}/grade router handler, test run checkpoint
- Phase 4 (US2 Adaptive Path, T015–T018): 5-case contract test suite, recommend_learning_path()
  service function, GET /{user_id}/recommend router handler, test run checkpoint
- Phase 5 (US3 Usage, T019–T021): 5-case contract test suite, GET /{user_id} usage router, test run
- Phase 6 (Polish, T022–T025): zero-LLM audit, full test suite, quickstart smoke tests, Fly.io deploy

Tests included per SC-007 (explicit success criterion). Zero real LLM tokens in CI (AsyncMock).
All 3 user stories are independently testable after Foundational phase completes.

## Outcome

- ✅ Impact: 25 tasks generated; immediately executable; no Phase 1 files opened
- 🧪 Tests: Included — 18 test cases across 3 test files (all mock LLM)
- 📁 Files: specs/2-phase2-hybrid-intelligence/tasks.md
- 🔁 Next prompts: /sp.implement (red-green-refactor on T001 onwards)
- 🧠 Reflection: Structured tests-first (T011, T015, T019 written before implementation)
  enforces TDD for all 3 user stories. Foundational phase cleanly blocks story work.

## Evaluation notes (flywheel)

- Failure modes observed: PowerShell prerequisites script unavailable (WSL2); all docs
  already in context from prior /sp.plan run so agent-native generation used directly.
- Graders run and results (PASS/FAIL): Format validation — all 25 tasks follow
  [checkbox][TaskID][P?][Story?][description+filepath] format. PASS.
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): /sp.implement starting at T001
