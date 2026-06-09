---
id: "004"
title: Phase 2 Hybrid Intelligence Plan
stage: plan
date: 2026-05-15
surface: agent
model: claude-sonnet-4-6
feature: 2-phase2-hybrid-intelligence
branch: 2-phase2-hybrid-intelligence
user: Sami Ullah
command: /sp.plan
labels: ["plan","phase2","hybrid-intelligence","openai","llm-graded","adaptive-learning","fastapi"]
links:
  spec: specs/2-phase2-hybrid-intelligence/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/2-phase2-hybrid-intelligence/plan.md
  - specs/2-phase2-hybrid-intelligence/research.md
  - specs/2-phase2-hybrid-intelligence/data-model.md
  - specs/2-phase2-hybrid-intelligence/contracts/openapi.yaml
  - specs/2-phase2-hybrid-intelligence/quickstart.md
  - CLAUDE.local.md
tests:
  - N/A
---

## Prompt

 create plan for step 2 dont touch step 1

## Response snapshot

Created full Phase 2 implementation plan at `specs/2-phase2-hybrid-intelligence/`:

**research.md** — 7 decisions: OpenAI GPT-4o-mini, Structured Outputs, FastAPI
`Depends(require_premium)` gate, `hybrid_usage` table, `llm_service.py` service layer,
SQLAlchemy `create_all` migration, `AsyncMock` test strategy.

**data-model.md** — 2 new SQLite tables (`hybrid_usage`, `assessment_submissions`),
Pydantic request/response models (`GradeRequest/Response`, `LearningPathResponse`,
`UsageResponse`), R2 read usage, env vars, cost formula constants.

**contracts/openapi.yaml** — OpenAPI 3.1 spec for 3 new endpoints:
`POST /premium/assessments/{quiz_id}/grade`,
`GET /premium/learning-path/{user_id}/recommend`,
`GET /premium/usage/{user_id}`.

**quickstart.md** — Local dev setup, premium user promotion, smoke tests for all 3
endpoints, zero-LLM audit commands, cost estimate table, Fly.io deploy with new secret.

**plan.md** — Constitution Check (all 6 Phase 2 + 4 Phase 1 principles pass), additive
source code structure (12 new/modified files, no Phase 1 file deleted), prompt designs
for both LLM features, error handling strategy, acceptance gate checklist.

**CLAUDE.local.md** — Updated with Phase 2 technologies, structure, rules, and commands.

No Phase 1 files were modified. PowerShell unavailable; agent-native file creation used.

## Outcome

- ✅ Impact: Phase 2 plan complete — 6 artifacts created, agent context updated.
- 🧪 Tests: N/A (planning only)
- 📁 Files: plan.md, research.md, data-model.md, contracts/openapi.yaml, quickstart.md, CLAUDE.local.md
- 🔁 Next prompts: /sp.tasks to generate implementation tasks for Phase 2
- 🧠 Reflection: Kept changes strictly additive — 3 new routers, 1 new service, 1 new
  models file, 2 new DB tables. Phase 1 audit commands preserved and extended. Cost
  estimate ($0.004/user/month) well within SC-005 target of $0.10.

## Evaluation notes (flywheel)

- Failure modes observed: PowerShell not available (WSL2); used agent-native tools.
  setup-plan.ps1 script skipped; all artifacts written directly.
- Graders run and results (PASS/FAIL): Constitution Check — all 10 gates PASS
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): /sp.tasks 2-phase2-hybrid-intelligence
