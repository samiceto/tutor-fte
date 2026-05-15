<!--
=== SYNC IMPACT REPORT ===
Version change: (template) → 1.0.0
Added sections:
  - Hackathon Overview (Executive Summary)
  - Step 1: Phase 1 Constitution (Zero-Backend-LLM)
  - 7 Principles for Phase 1
  - Phase Roadmap section
  - Governance section
Modified principles: N/A (initial fill from template)
Removed sections: All placeholder bracket tokens replaced
Templates checked:
  - .specify/templates/plan-template.md       ✅ compatible (Constitution Check section present)
  - .specify/templates/spec-template.md       ✅ compatible (FR/SC sections align)
  - .specify/templates/tasks-template.md      ✅ compatible (phased structure matches)
  - .specify/templates/phr-template.prompt.md ✅ compatible
Deferred TODOs: none
=== END SYNC IMPACT REPORT ===
-->

# Course Companion FTE Constitution

## Hackathon Overview — Executive Summary

**Event**: Agent Factory Hackathon IV — Panaversity, January 2026
**Goal**: Build a Course Companion FTE (Full-Time Equivalent) — a Digital Educational
Tutor that operates 24/7 at 85–90% cost savings versus human tutors.

### What Is Being Built

An AI-native Course Companion that teaches, explains, quizzes, tracks, and adapts for
students at scale. Students access it via two frontends:

- **ChatGPT App** (Phase 1 & 2) — Conversational UI reaching 800M+ ChatGPT users
- **Web App** (Phase 3) — Full LMS dashboard with progress visuals and admin features

### Three-Phase Delivery Road Map

| Phase | Name | Backend | Frontend | Key Constraint |
|-------|------|---------|----------|----------------|
| Phase 1 (Step 1) | Zero-Backend-LLM | FastAPI — deterministic only | ChatGPT App | NO LLM calls in backend |
| Phase 2 (Step 2) | Hybrid Intelligence | FastAPI + LLM API (premium) | ChatGPT App | LLM gated behind paywall |
| Phase 3 (Step 3) | Full Web App | Consolidated FastAPI + LLM | Next.js/React | End-to-end standalone app |

### The Digital FTE Value Proposition

A Digital Tutor FTE delivers 50,000+ tutoring sessions/month at ~$0.25/session versus
$50+ for human tutoring — a 99% cost reduction with 99%+ consistency via guardrails
and Agent Skills.

### Agent Factory Context

- **You (the team)** write the Spec (requirements, guardrails, skills)
- **General Agent (Claude Code)** manufactures the Custom Agent code via SDD
- **Custom Agent (Course Companion FTE)** runs in production serving students

### Technology Stack by Layer

| Layer | Technology | Active In |
|-------|------------|-----------|
| L3 | FastAPI (Python) | All phases |
| L6 | Runtime Skills + MCP | All phases |
| L4 | OpenAI Agents SDK | Phase 2 & 3 |
| L5 | Claude Agent SDK | Phase 2 & 3 |
| L2 | Dapr + Workflows | Phase 2 & 3 |
| L1 | Apache Kafka | Phase 2 & 3 |
| L0 | Agent Sandbox (gVisor) | Phase 2 & 3 |
| L7 | A2A Protocol | Phase 2 & 3 |

### Content Topic

**Selected**: Option B — Cloud-Native Python (FastAPI, Containers, Kubernetes basics)

---

## Step 1: Phase 1 Constitution — Zero-Backend-LLM

*This section governs all Phase 1 development. Steps 2 and 3 will be appended as
subsequent phases are reached.*

## Core Principles

### I. Zero-Backend-LLM Enforcement (NON-NEGOTIABLE)

The backend MUST perform zero LLM inference in Phase 1. All intelligent behaviour —
explanation, Q&A, encouragement, tone adaptation — MUST be delegated entirely to
ChatGPT operating as the frontend AI.

- Backend calls to any LLM API (OpenAI, Anthropic, etc.) are **strictly forbidden**.
- RAG summarization, prompt orchestration, and agent loops MUST NOT exist server-side.
- Content generation MUST be pre-generated and stored; no runtime synthesis.
- **Disqualification trigger**: any LLM API call, summarization logic, or agent loop
  detected in backend code during code review or API audit results in immediate
  Phase 1 disqualification.

*Rationale*: Zero marginal LLM cost per user enables scaling to 100k+ users without
linear cost growth. ChatGPT handles intelligence; the backend handles data.

### II. Deterministic Backend

All backend logic MUST be rule-based and produce the same output for the same input
with no stochastic elements.

Allowed backend operations:

| Component | Example Endpoint |
|-----------|-----------------|
| Content APIs — serve verbatim from Cloudflare R2 | `GET /chapters/{id}` |
| Navigation APIs — sequential chapter ordering | `GET /chapters/{id}/next` |
| Quiz APIs — answer-key grading only | `POST /quizzes/{id}/submit` |
| Progress APIs — store completion and streaks | `PUT /progress/{user_id}` |
| Search APIs — keyword or embedding vector lookup | `GET /search?q=topic` |
| Access Control — freemium gate checks | `GET /access/check` |

*Rationale*: Determinism makes the system auditable, cacheable, and cheaply scalable.

### III. Six Required Features (Phase 1)

All six features MUST be implemented and demonstrable before Phase 1 is complete:

1. **Content Delivery** — Backend serves content verbatim; ChatGPT explains at
   learner's level.
2. **Navigation** — Backend returns next/previous chapters; ChatGPT suggests optimal
   path.
3. **Grounded Q&A** — Backend returns relevant sections; ChatGPT answers using
   content only (no hallucination).
4. **Rule-Based Quizzes** — Backend grades with answer key; ChatGPT presents,
   encourages, and explains.
5. **Progress Tracking** — Backend stores completion and streaks; ChatGPT celebrates
   and motivates.
6. **Freemium Gate** — Backend checks access rights; ChatGPT explains premium
   gracefully.

*Rationale*: These six features constitute a minimum viable educational product
that validates the Zero-Backend-LLM architecture end-to-end.

### IV. Dual-Frontend Architecture Separation

Frontend and backend MUST maintain separate codebases with a clean API contract.

- ChatGPT App frontend: built with OpenAI Apps SDK; communicates only via HTTP to
  backend APIs.
- Backend: FastAPI (Python); exposes REST endpoints consumed by any frontend.
- No business logic MUST leak into the ChatGPT system prompt beyond grounding
  instructions and content retrieved from backend APIs.

*Rationale*: Separation ensures Phase 3 Web App can reuse the same backend without
refactoring, and allows independent deployment and testing of each layer.

### V. Content Storage on Cloudflare R2

All course content, media assets, and quiz banks MUST be stored in Cloudflare R2.

- Content MUST be pre-loaded into R2 before the ChatGPT App is deployed.
- Backend MUST retrieve content from R2 at request time; no in-process content
  caching that bypasses R2 as source of truth.
- R2 bucket layout MUST be documented in `docs/content-structure.md`.

*Rationale*: R2 provides near-zero egress cost and global CDN-level availability,
matching the scalability ambition of the Digital FTE thesis.

### VI. Spec-Driven Development via Agent Factory

All features MUST be specified before implementation using the SDD workflow:

1. `/sp.specify` → `specs/<feature>/spec.md`
2. `/sp.plan` → `specs/<feature>/plan.md`
3. `/sp.tasks` → `specs/<feature>/tasks.md`
4. Implement tasks in Red-Green-Refactor order
5. Record every user input as a PHR in `history/prompts/`

Claude Code (General Agent) MUST manufacture code from specs; teams MUST NOT skip
spec artifacts and jump directly to implementation.

*Rationale*: Spec-Driven Development is the Agent Factory methodology being evaluated
in this hackathon. Compliance is both a process requirement and a graded deliverable.

### VII. No Secrets in Code

API keys, database credentials, R2 secrets, and all sensitive configuration MUST be
stored in `.env` files (git-ignored) and accessed via environment variables.

- `.env.example` MUST be committed with placeholder values and documentation.
- `secrets` MUST NOT appear in any committed file, log output, or spec artifact.

*Rationale*: Production deployments and hackathon judges will review code; exposed
secrets risk disqualification and real-world harm.

---

## Phase Roadmap (Append-Only)

*Each step below is appended when that phase begins. Step 1 is active.*

- **Step 1** ✅ ACTIVE — Zero-Backend-LLM Phase 1 (this section)
- **Step 2** 🔒 PENDING — Hybrid Intelligence Phase 2 (to be appended)
- **Step 3** 🔒 PENDING — Full Web App Phase 3 (to be appended)

---

## Governance

This constitution supersedes all other team practices for the Course Companion FTE
project. Compliance is mandatory for all contributors.

**Amendment Procedure**:
1. Propose change in a GitHub issue or team discussion.
2. Obtain consensus from at least two team members.
3. Update this file, increment version (MAJOR/MINOR/PATCH), update
   `LAST_AMENDED_DATE`.
4. Run consistency propagation checklist against all templates.
5. Commit with message: `docs: amend constitution to vX.Y.Z (<reason>)`.

**Versioning Policy**:
- MAJOR: Remove or redefine a core principle.
- MINOR: Add a new principle or phase step.
- PATCH: Clarify wording, fix typos, add examples.

**Compliance Review**:
- Every PR MUST be checked against the active Step's principles before merge.
- Phase gate reviews (end of each Step) MUST verify all required features and
  spec artifacts exist before the next Step is unlocked.
- Zero-Backend-LLM compliance MUST be verified via code review + API audit
  before Phase 1 is declared complete.

**Version**: 1.0.0 | **Ratified**: 2026-05-14 | **Last Amended**: 2026-05-14
