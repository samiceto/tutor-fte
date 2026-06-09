---
id: "003"
title: Phase 3 Full Web App Constitution
stage: constitution
date: 2026-05-15
surface: agent
model: claude-sonnet-4-6
feature: none
branch: 2-phase2-hybrid-intelligence
user: Sami Ullah
command: /sp.constitution
labels: ["constitution","phase3","web-app","nextjs","consolidated-api","lms"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - .specify/memory/constitution.md
tests:
  - N/A
---

## Prompt

 Phase 3 Web App
Full end-to-end Web App.
Phase 2 Web App Architecture Pattern
Web App (Next.js)
 ↓
Backend
 └─ APIs (All Features) (FastAPIs)
     └─ LLM calls
For Web App there will be a single set of APIs
 this is phase 3 , create heading named step 3 and create constituiton under this heading for phase 3

## Response snapshot

Updated `.specify/memory/constitution.md` to version 1.2.0 (MINOR bump — new phase step added):
- Appended "Step 3: Phase 3 Constitution — Full Web App (Next.js + Consolidated FastAPI)" after Step 2.
- Architecture pattern: Next.js → Single Unified FastAPI (Phase 1 deterministic + Phase 2 LLM).
- Added 6 principles (W-I through W-VI):
  - W-I: Single Unified API Set — no duplicate/shadow APIs; existing Phase 1/2 contracts unchanged
  - W-II: Next.js App Router as sole Phase 3 frontend; lives in `webapp/` directory
  - W-III: Full LMS Feature Surface — all 8 features (Phase 1 + Phase 2) accessible via web UI
  - W-IV: End-to-End Standalone — no ChatGPT/Agents SDK dependency; direct HTTP to FastAPI
  - W-V: Frontend–Backend Deployment Separation — Vercel (Next.js) + Fly.io (FastAPI); CORS configured
  - W-VI: SDD Compliance — same spec→plan→tasks workflow; `specs/3-phase3-web-app/`
- Phase Roadmap: Step 2 → COMPLETE, Step 3 → ACTIVE.
- Steps 1 and 2 content completely untouched.

## Outcome

- ✅ Impact: Constitution v1.2.0 — Step 3 section added; Steps 1 and 2 preserved intact.
- 🧪 Tests: N/A (documentation update only)
- 📁 Files: .specify/memory/constitution.md
- 🔁 Next prompts: /sp.specify for Phase 3 web app feature spec
- 🧠 Reflection: Key governance decision is W-I (single API set) — this prevents the common
  mistake of creating a new backend for the web frontend and ensures Phase 1/2 work is reused.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): N/A
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): /sp.specify for 3-phase3-web-app
