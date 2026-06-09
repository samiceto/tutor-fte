---
id: "007"
title: Phase 3 Web App Plan
stage: plan
date: 2026-05-15
surface: agent
model: claude-sonnet-4-6
feature: 3-phase3-web-app
branch: 3-phase3-web-app
user: Sami Ullah
command: /sp.plan
labels: ["plan","phase3","web-app","nextjs","tailwind","shadcn","vercel","lms"]
links:
  spec: specs/3-phase3-web-app/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/3-phase3-web-app/plan.md
  - specs/3-phase3-web-app/research.md
  - specs/3-phase3-web-app/data-model.md
  - specs/3-phase3-web-app/contracts/api-mapping.md
  - specs/3-phase3-web-app/quickstart.md
  - CLAUDE.local.md
tests:
  - N/A
---

## Prompt

for step 3

## Response snapshot

Created full Phase 3 implementation plan at `specs/3-phase3-web-app/`:

**research.md** — 7 decisions: Next.js 14 App Router + RSC, Tailwind + shadcn/ui,
cookie-based session (no OAuth), centralised lib/api.ts fetch wrapper, react-markdown
for chapter content, FastAPI CORSMiddleware (only backend change), Vercel deployment.

**data-model.md** — TypeScript types mirroring all Phase 1 + Phase 2 backend schemas
(Chapter, Quiz, QuizResult, ProgressSummary, GradeResponse, LearningPathResponse,
UsageResponse), frontend-only types (UserSession, ApiError, QuizFormState), full
page→API mapping table, 40-file webapp/ directory structure.

**contracts/api-mapping.md** — No new endpoints. Maps all 4 user stories to existing
Phase 1 + Phase 2 endpoints. Documents CORS backend change. Defines error→UI mapping
(403→PremiumGate, 503→retry, 404→not-found).

**quickstart.md** — CORS setup, Next.js bootstrap with shadcn/ui, env config, dev
server, 4 manual smoke test suites (US1–US4), zero-LLM audit, Vercel + Fly.io deploy.

**plan.md** — Constitution check (all 6 W-I–W-VI + Phase 1 principles pass), full
webapp/ source structure (30+ files), session flow, api.ts design, page implementations,
PremiumGate pattern, 2-file backend changes, risk register, acceptance gate checklist.

**CLAUDE.local.md** — Updated with Phase 3 tech stack, structure, and critical rules.

No existing backend routes modified. Only backend/app/main.py (+3 lines CORS) and
backend/app/core/config.py (+1 field) need minimal additions.

## Outcome

- ✅ Impact: Phase 3 plan complete — 6 artifacts created, agent context updated.
- 🧪 Tests: N/A (manual smoke tests in quickstart.md; no automated frontend tests)
- 📁 Files: plan.md, research.md, data-model.md, contracts/api-mapping.md, quickstart.md, CLAUDE.local.md
- 🔁 Next prompts: /sp.tasks to generate Phase 3 implementation task list
- 🧠 Reflection: Key insight — Phase 3 is almost entirely new frontend code (webapp/);
  backend only needs CORS. This makes it cleanly additive. shadcn/ui + RSC combination
  gives production-quality UI with minimal boilerplate.

## Evaluation notes (flywheel)

- Failure modes observed: PowerShell unavailable (WSL2); agent-native artifact creation used.
- Graders run and results (PASS/FAIL): Constitution Check — all 9 gates (6 Phase 3 + 3 Phase 1) PASS
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): /sp.tasks 3-phase3-web-app
