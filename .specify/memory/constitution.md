<!--
=== SYNC IMPACT REPORT ===
Version change: 1.1.0 → 1.2.0
Added sections:
  - Step 3: Phase 3 Constitution (Full Web App — Next.js + Consolidated FastAPI)
  - 6 Principles for Phase 3 (W-I through W-VI)
Modified principles: N/A (Steps 1 and 2 untouched)
Removed sections: none
Templates checked:
  - .specify/templates/plan-template.md       ✅ compatible (Constitution Check section present)
  - .specify/templates/spec-template.md       ✅ compatible (FR/SC sections align)
  - .specify/templates/tasks-template.md      ✅ compatible (phased structure matches)
  - .specify/templates/phr-template.prompt.md ✅ compatible
Phase Roadmap: Step 2 promoted to COMPLETE; Step 3 promoted from PENDING → ACTIVE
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

## Step 2: Phase 2 Constitution — Hybrid Intelligence (Paid Premium)

*This section governs all Phase 2 development. Phase 1 principles remain fully in effect
for all non-hybrid routes. Hybrid routes are strictly additive and isolated.*

### Phase 2 Goal

Add selective backend intelligence that:
- Delivers clear additional educational value beyond Phase 1 capabilities.
- Is cost-justified as a premium feature (paid users only).
- Is cleanly isolated from Phase 1 deterministic logic.
- Demonstrates why each hybrid feature cannot be implemented with a zero-LLM design.

**Architecture pattern**:

```
ChatGPT App
 ↓
Backend
 ├─ Deterministic APIs (Phase 1, zero-LLM, unchanged)
 └─ Hybrid Intelligence APIs (Phase 2, premium-gated)
     └─ LLM calls (OpenAI / Anthropic)
```

### Selected Hybrid Features

Two features are activated for Phase 2:

| Feature | What It Does | Why LLM Is Necessary |
|---------|-------------|----------------------|
| **B. LLM-Graded Assessments** | Evaluates free-form written answers with detailed, rubric-aligned feedback | Rule-based grading cannot evaluate open-ended reasoning or partial credit in prose |
| **A. Adaptive Learning Path** | Analyzes per-user progress patterns and generates personalized chapter recommendations | Requires multi-variable reasoning over learning history; BM25/rule-based heuristics produce brittle, non-contextual results |

### Core Principles

#### P-I. Hybrid Intelligence Is Feature-Scoped (NON-NEGOTIABLE)

LLM calls MUST be confined to the two selected hybrid features only. All other backend
routes MUST remain zero-LLM as per Phase 1 Principle I.

- Hybrid routes MUST reside under dedicated URL prefixes: `/premium/assessments/*`
  and `/premium/learning-path/*`.
- No LLM logic MUST bleed into Phase 1 routes (`/chapters`, `/quizzes`, `/progress`,
  `/search`, `/access`).
- **Disqualification trigger**: any LLM call detected outside the `/premium/*` prefix
  during code review or API audit.

*Rationale*: Scope containment ensures Phase 1 auditability is preserved and prevents
runaway cost from unintentional LLM use.

#### P-II. User-Initiated Triggers Only

Hybrid features MUST be activated exclusively by explicit user request. Auto-triggering
hybrid features on page load, quiz completion, or any background event is forbidden.

- Each hybrid endpoint MUST require an explicit HTTP call initiated by the user
  (via ChatGPT function tool or direct API call).
- No webhooks, background jobs, or scheduled tasks MUST invoke LLM APIs automatically.

*Rationale*: User-initiated invocation keeps costs predictable, preserves user agency,
and avoids surprise charges to premium subscribers.

#### P-III. Premium Gate Enforcement

Hybrid endpoints MUST verify premium status before executing any LLM call.

- `GET /access/check?feature=assessments` and `GET /access/check?feature=learning-path`
  MUST return a 403 for non-premium users before any LLM token is consumed.
- The access check MUST be the first operation in every hybrid handler — no partial
  processing before the gate.
- ChatGPT MUST gracefully communicate premium upsell when a 403 is returned.

*Rationale*: Revenue sustainability requires that LLM costs are offset by premium
subscriptions. A pre-LLM gate ensures zero cost leakage to free-tier users.

#### P-IV. Per-User Cost Tracking

Every LLM call in a hybrid route MUST record token usage and estimated USD cost against
the requesting user ID.

- Cost data MUST be stored in a `hybrid_usage` table (or equivalent) with columns:
  `user_id`, `feature`, `prompt_tokens`, `completion_tokens`, `estimated_cost_usd`,
  `created_at`.
- A `/premium/usage/{user_id}` endpoint MUST expose cost data (admin or self only).
- Monthly cost per user MUST be surfaced in the hackathon cost analysis document.

*Rationale*: Transparent cost tracking is a Phase 2 judging criterion. Hidden costs
are explicitly listed as a disqualifying violation.

#### P-V. Hybrid Route Isolation and Separate Spec Artifacts

Each hybrid feature MUST have its own spec, plan, and tasks files under
`specs/2-phase2-<feature-slug>/`.

- Hybrid routes MUST be implemented in separate FastAPI routers
  (`app/routers/premium_assessments.py`, `app/routers/premium_learning_path.py`).
- Phase 1 routers MUST NOT be modified to accommodate Phase 2 logic.
- Integration tests for hybrid routes MUST be in `backend/tests/premium/` and MUST
  mock LLM API calls to avoid real token spend in CI.

*Rationale*: Isolation enables independent deployment, rollback, and auditability of
each hybrid feature without risk to the proven Phase 1 baseline.

#### P-VI. Why-Hybrid Justification Required

Every hybrid feature MUST include a written justification explaining why the feature
cannot be implemented with a zero-LLM design.

- Justification MUST appear in `specs/2-phase2-<feature-slug>/spec.md` under a
  "Why LLM Is Necessary" section.
- Justification MUST reference specific limitations of rule-based or BM25 approaches.
- Vague justifications ("LLM is smarter") are not acceptable.

*Rationale*: Phase 2 judging criteria explicitly require teams to demonstrate that
hybrid features are genuinely LLM-dependent, not convenience choices.

---

## Step 3: Phase 3 Constitution — Full Web App (Next.js + Consolidated FastAPI)

*This section governs all Phase 3 development. All Phase 1 and Phase 2 principles
remain fully in effect. Phase 3 adds a Next.js web frontend and consolidates all
backend APIs into a single unified set.*

### Phase 3 Goal

Deliver a full end-to-end, standalone web application that:
- Replaces the ChatGPT App frontend with a purpose-built Next.js/React LMS dashboard.
- Exposes all Phase 1 (deterministic) and Phase 2 (premium/LLM) features through a
  single, unified FastAPI backend — no separate API sets.
- Requires no external AI frontend (ChatGPT, OpenAI Agents SDK) to operate.
- Provides rich UI: progress visuals, chapter navigation, quiz interface, admin panel.

**Architecture pattern**:

```
Web App (Next.js)
 ↓
Backend (Single Unified FastAPI)
 ├─ Deterministic APIs  (Phase 1 — zero-LLM)
 └─ Hybrid Intelligence APIs  (Phase 2 — premium-gated LLM)
```

### Core Principles

#### W-I. Single Unified API Set (NON-NEGOTIABLE)

Phase 3 MUST use a single consolidated FastAPI backend serving all features.

- Phase 1 deterministic routes (`/chapters`, `/quizzes`, `/progress`, `/search`,
  `/access`) and Phase 2 premium routes (`/premium/*`) MUST coexist in one API.
- No duplicate or shadow API sets MUST be created for the web frontend.
- The same `openapi.yaml` contracts from Phase 1 and Phase 2 govern Phase 3
  backend calls; no breaking changes to existing endpoint contracts are permitted.
- The Next.js frontend MUST call the backend exclusively via these existing API
  contracts.

*Rationale*: A single API set eliminates synchronisation drift between frontends,
reduces operational surface area, and allows Phase 1/2 ChatGPT App and Phase 3
Web App to coexist without a forked backend.

#### W-II. Next.js as the Sole Phase 3 Frontend

The Phase 3 web interface MUST be built with **Next.js (React)**. No other frontend
framework is permitted for this phase.

- Next.js App Router MUST be used (not Pages Router).
- All page components MUST be React Server Components by default; client components
  (`"use client"`) MUST be used only where interactivity requires it.
- The Next.js app MUST reside in a `webapp/` directory at the repository root,
  separate from the `backend/` and `agent/` directories.
- Authentication context (user ID, tier) MUST be managed via Next.js session cookies
  or server-side session; no user credentials MUST be exposed to the browser.

*Rationale*: Next.js App Router provides server-side rendering for fast initial page
loads, co-located data fetching, and React's component model for the LMS dashboard UI.

#### W-III. Full LMS Feature Surface

The Next.js web app MUST expose all features from Phase 1 and Phase 2 through its UI:

| Feature Group | UI Requirement |
|--------------|----------------|
| Content Delivery | Chapter reader with Markdown rendering |
| Navigation | Sidebar or breadcrumb with next/previous chapter links |
| Grounded Q&A | Chat or search panel calling `/search` endpoint |
| Rule-Based Quizzes | Interactive quiz UI with score display |
| Progress Tracking | Dashboard showing completion %, streaks, chapter history |
| Freemium Gate | Upgrade prompt / paywall UI for premium-only content |
| LLM-Graded Assessments (Phase 2) | Free-form text input with structured feedback display |
| Adaptive Learning Path (Phase 2) | Recommended chapters panel with per-chapter rationale |
| Premium Usage / Cost | Admin or user cost dashboard showing `hybrid_usage` records |

*Rationale*: Phase 3 is the full-product delivery milestone. All eight features must
be accessible without the ChatGPT intermediary.

#### W-IV. End-to-End Standalone Operation

The Phase 3 system MUST operate fully without ChatGPT, the OpenAI Agents SDK frontend,
or any external AI intermediary.

- The Next.js app MUST call the FastAPI backend directly via HTTP (fetch / axios /
  server actions); it MUST NOT proxy requests through any AI agent layer.
- The `agent/` directory (Phase 1/2 OpenAI Agents SDK frontend) remains in the repo
  but is NOT a dependency of Phase 3 and MUST NOT be imported or required.
- A user completing the full course journey (onboard → read → quiz → track → premium)
  MUST be achievable entirely within the Next.js web app.

*Rationale*: Standalone operation validates that the backend API contract is complete
and self-sufficient — the core deliverable of the hackathon's Full Web App phase.

#### W-V. Frontend–Backend Deployment Separation

The Next.js app and FastAPI backend MUST be independently deployable.

- Next.js app: deployed to **Vercel** (recommended) or equivalent static/serverless host.
- FastAPI backend: continues on **Fly.io** (already deployed in Phase 1/2).
- CORS MUST be configured on the FastAPI backend to allow requests from the production
  Next.js origin.
- A `NEXT_PUBLIC_BACKEND_URL` environment variable MUST point the Next.js app to the
  backend; no hardcoded URLs are permitted in Next.js source files.
- Both deployments MUST have their own `.env.example` files documenting all required
  variables.

*Rationale*: Independent deployment allows frontend and backend to be updated, scaled,
and rolled back separately — matching the decoupled architecture established in Phase 1.

#### W-VI. Spec-Driven Development Compliance (Phase 3)

The same SDD workflow used in Phases 1 and 2 MUST be followed for Phase 3:

1. `/sp.specify` → `specs/3-phase3-web-app/spec.md`
2. `/sp.plan` → `specs/3-phase3-web-app/plan.md`
3. `/sp.tasks` → `specs/3-phase3-web-app/tasks.md`
4. Implement tasks in Red-Green-Refactor order
5. Record every user input as a PHR in `history/prompts/`

Spec artifacts for Phase 3 MUST cover both the Next.js frontend and any backend
changes (CORS, env config). Judges will verify SDD compliance across all three phases.

*Rationale*: Consistent SDD compliance across all phases is a graded criterion.
Breaking the workflow for the most complex phase would undermine the evaluation.

---

## Phase Roadmap (Append-Only)

*Each step below is appended when that phase begins.*

- **Step 1** ✅ COMPLETE — Zero-Backend-LLM Phase 1
- **Step 2** ✅ COMPLETE — Hybrid Intelligence Phase 2
- **Step 3** ✅ ACTIVE — Full Web App Phase 3 (this section)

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

**Version**: 1.2.0 | **Ratified**: 2026-05-14 | **Last Amended**: 2026-05-15
