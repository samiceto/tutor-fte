---
id: "001"
title: "Course Companion FTE Phase 1 Constitution"
stage: constitution
date: 2026-05-14
surface: agent
model: claude-sonnet-4-6
feature: none
branch: master
user: Sami Ullah
command: /sp.constitution
labels: ["constitution", "phase1", "zero-backend-llm", "hackathon4", "fte"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - .specify/memory/constitution.md
  - history/prompts/constitution/001-course-companion-fte-phase1-constitution.constitution.prompt.md
tests:
  - null
---

## Prompt

Course Companion FTE
Agent Factory Hackathon IV Document
Building a Digital Full-Time Equivalent Educational Tutor
A Dual-Frontend Architecture with Zero-Backend-LLM Default
→ Selective Hybrid Intelligence

Version 1.0 — January 2026
Prepared for Panaversity Agent Factory Development Hackathon

[Full hackathon specification document provided covering: Executive Summary, Digital FTE
Thesis, Project Overview with Dual Frontend Architecture, Technical Stack Layers,
Zero-Backend-LLM Architecture Principle, Phase 1 ChatGPT App requirements with 6
required features, strict disqualification criteria, and course content options A–D.]

User instruction: "this is my hackathon, your task is to create constitution for this,
on top create a summary for complete overview of hackathon, and create constitution for
phase 1, and name it step 1, as we move forward we append step 2 and more"

## Response snapshot

Created `.specify/memory/constitution.md` (v1.0.0) with:

1. **Hackathon Overview — Executive Summary**: Three-phase road map table, Digital FTE
   value proposition (~$0.25/session vs $50+ human), Agent Factory context, tech stack
   by layer, content topic selection note.

2. **Step 1: Phase 1 Constitution** with 7 core principles:
   - I. Zero-Backend-LLM Enforcement (NON-NEGOTIABLE, disqualification trigger defined)
   - II. Deterministic Backend (allowed operations table)
   - III. Six Required Features (all 6 Phase 1 features enumerated)
   - IV. Dual-Frontend Architecture Separation
   - V. Content Storage on Cloudflare R2
   - VI. Spec-Driven Development via Agent Factory
   - VII. No Secrets in Code

3. **Phase Roadmap** (append-only): Step 1 ACTIVE, Steps 2 & 3 PENDING.

4. **Governance**: Amendment procedure, versioning policy, compliance review checkpoints.

## Outcome

- ✅ Impact: Project constitution established at v1.0.0 — all Phase 1 rules codified
- 🧪 Tests: N/A (constitution artifact, not code)
- 📁 Files: .specify/memory/constitution.md written (overwrite of template)
- 🔁 Next prompts: /sp.specify <feature> to begin Phase 1 feature specs; /sp.adr for
  significant architectural decisions; append Step 2 to constitution when Phase 2 begins
- 🧠 Reflection: Zero-Backend-LLM is the critical enforcement rule — the disqualification
  trigger is explicitly codified so teams have no ambiguity about the constraint

## Evaluation notes (flywheel)

- Failure modes observed: No script found at .specify/scripts/bash/create-phr.sh —
  used agent-native file write fallback
- Graders run and results (PASS/FAIL): N/A
- Prompt variant (if applicable): initial constitution creation
- Next experiment: Verify constitution gates appear correctly in /sp.plan Constitution
  Check section when first feature plan is generated
