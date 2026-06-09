# Implementation Plan: Phase 3 — Full Web App (Next.js LMS Dashboard)

**Branch**: `3-phase3-web-app` | **Date**: 2026-05-15 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/3-phase3-web-app/spec.md`

---

## Summary

Build a standalone Next.js 14 LMS web application that exposes all Phase 1 and Phase 2
course features through a browser UI — chapter reading, quizzes, progress tracking,
premium AI assessments, adaptive recommendations, and an admin cost dashboard. The
existing FastAPI backend requires only one additive change (CORS middleware). All
new development is in the `webapp/` directory.

---

## Technical Context

**Language/Version**: TypeScript 5 + Node.js 20
**Primary Dependencies**: Next.js 14 (App Router), React 18, Tailwind CSS, shadcn/ui,
  react-markdown + remark-gfm, cookie (browser session)
**Backend**: Existing FastAPI on Fly.io — unchanged except CORS addition
**Storage**: No new storage; browser cookie (`tutor_user_id`) for session only
**Testing**: Phase 3 does not add automated tests (visual/interactive UI; covered by
  manual smoke tests in quickstart.md and existing backend test suite)
**Target Platform**: Web browser (desktop + tablet ≥ 768 px); deployed on Vercel
**Performance Goals**: Chapter list and content pages ≤ 3 s initial load (RSC);
  AI feature responses ≤ 10 s (per SC-004)
**Constraints**: No new backend endpoints; no new DB tables; BACKEND_API_KEY server-only
**Scale/Scope**: Single-tenant hackathon demo; Vercel hobby tier sufficient

---

## Constitution Check

*All Phase 3 gates pass. Phase 1 + Phase 2 principles also verified.*

### Phase 3 Principles

| Principle | Requirement | Status |
|-----------|-------------|--------|
| W-I: Single Unified API | Use existing Phase 1 + Phase 2 backend; no new API sets | ✅ `webapp/lib/api.ts` calls existing endpoints only |
| W-II: Next.js App Router | App Router, RSC by default, `webapp/` directory | ✅ `webapp/app/` with RSC pages + selective Client Components |
| W-III: Full LMS Surface | All 8 features accessible via web UI | ✅ 5 pages cover all FR-001–FR-016 |
| W-IV: Standalone Operation | No ChatGPT / Agents SDK dependency | ✅ Direct `fetch()` to FastAPI; `agent/` not imported |
| W-V: Separate Deployments | Vercel (Next.js) + Fly.io (FastAPI); CORS + env var | ✅ `NEXT_PUBLIC_BACKEND_URL` env; CORS middleware on backend |
| W-VI: SDD Compliance | `specs/3-phase3-web-app/` workflow | ✅ This plan document |

### Phase 1 Principles (still active)

| Principle | Status |
|-----------|--------|
| I. Zero-LLM on Phase 1 routes | ✅ Backend unchanged; no `openai` in Phase 1 routers |
| IV. Dual-Frontend Separation | ✅ `webapp/` is a separate codebase; calls backend via HTTP only |
| VII. No Secrets in Code | ✅ `BACKEND_API_KEY` is server-only env var; never in browser bundle |

---

## Project Structure

### Documentation (this feature)

```text
specs/3-phase3-web-app/
├── plan.md              ← this file
├── research.md          ← 7 decisions
├── data-model.md        ← TypeScript types + page→API mapping + directory layout
├── quickstart.md        ← setup, smoke tests, deploy
├── contracts/
│   └── api-mapping.md   ← frontend→backend endpoint mapping (no new OpenAPI needed)
└── tasks.md             ← /sp.tasks output (not yet created)
```

### Source Code (new `webapp/` directory + 2 minor backend file edits)

```text
webapp/                                  ← NEW — entire Next.js app
  app/
    layout.tsx                           ← Root layout (SessionProvider, nav, Toaster)
    page.tsx                             ← Home — chapter listing (RSC)
    loading.tsx                          ← Skeleton cards for home
    error.tsx                            ← Root error boundary
    chapters/[id]/
      page.tsx                           ← Chapter reader (RSC)
      loading.tsx                        ← Chapter skeleton
      quiz/page.tsx                      ← Quiz + assessment (Client Component)
    dashboard/
      page.tsx                           ← Progress dashboard (RSC shell)
      loading.tsx
    admin/
      page.tsx                           ← Admin usage table (RSC)
  components/
    chapter/ChapterList.tsx              ← Chapter cards + free/premium badges
    chapter/ChapterReader.tsx            ← react-markdown renderer
    chapter/NavigationBar.tsx            ← Prev/Next chapter links
    quiz/QuizForm.tsx                    ← Multiple-choice form (Client)
    quiz/QuizResult.tsx                  ← Score + answer breakdown
    quiz/AssessmentInput.tsx             ← Free-form textarea + submit (Client, premium)
    progress/ProgressDashboard.tsx       ← Completion %, streak, chapter list
    progress/LearningPathPanel.tsx       ← Recommendations panel (Client, on-demand)
    premium/PremiumGate.tsx              ← Upgrade prompt overlay
    premium/AssessmentFeedback.tsx       ← Score + feedback card
    admin/UsageTable.tsx                 ← Per-user AI usage table
    shared/SearchBar.tsx                 ← Debounced search (Client)
    shared/LoadingSpinner.tsx
    shared/ErrorMessage.tsx
    shared/SessionSetup.tsx              ← First-visit user ID modal (Client)
  context/SessionContext.tsx             ← userId + userTier client context
  lib/api.ts                             ← Backend fetch wrapper + error mapping
  lib/session.ts                         ← Cookie helpers
  lib/types.ts                           ← TypeScript types (all entities)
  .env.example
  next.config.ts
  tailwind.config.ts
  components.json                        ← shadcn/ui config
  package.json
  tsconfig.json

backend/app/core/config.py               ← ADD: cors_origins field (1 line)
backend/app/main.py                      ← ADD: CORSMiddleware (3 lines)
```

---

## Phase 0 Summary — Research Decisions

All 7 decisions resolved in `research.md`:

| Decision | Choice |
|----------|--------|
| Framework | Next.js 14 App Router — RSC by default |
| Component library | Tailwind CSS + shadcn/ui |
| Session / auth | Cookie-based user ID; no OAuth |
| API client | Centralised `lib/api.ts`; server-only key |
| Markdown rendering | `react-markdown` + `remark-gfm` |
| CORS | `CORSMiddleware` in FastAPI; `cors_origins` env var |
| Deployment | Vercel (Next.js) + existing Fly.io (FastAPI) |

---

## Phase 1 Design Details

### 1. Session Flow

```
First visit:
  → SessionSetup modal → user enters/confirms user ID → written to cookie
  → SessionContext reads cookie → provides userId to all Client Components
  → api.ts injects X-User-ID header on every call

Returning visit:
  → Cookie present → SessionContext populated immediately
  → RSC pages call api.ts with cookie value from Next.js cookies() API
```

### 2. `lib/api.ts` — Fetch Wrapper

Two variants in one file:

```typescript
// SERVER variant (used in RSC — runs on Node.js)
export async function serverFetch<T>(path: string, options?: RequestInit): Promise<T>
// Reads BACKEND_API_KEY from process.env (server-only)
// Reads X-User-ID from Next.js cookies()

// CLIENT variant (used in Client Components — runs in browser)
export async function clientFetch<T>(path: string, userId: string, options?: RequestInit): Promise<T>
// Uses NEXT_PUBLIC_BACKEND_URL (public env)
// Key injected via a Next.js Server Action to avoid exposing it to browser
```

Error handling: maps HTTP status → `ApiError` discriminated union → component renders
appropriate UI (PremiumGate, retry, not-found).

### 3. Key Page Implementations

**Home page (`app/page.tsx`)** — RSC:
```
serverFetch('/chapters') → ChapterList component
```

**Chapter reader (`app/chapters/[id]/page.tsx`)** — RSC:
```
serverFetch('/chapters/{id}') + serverFetch('/access/check?chapter_id={id}')
→ if !allowed: render PremiumGate
→ if allowed: render ChapterReader (react-markdown) + NavigationBar
```

**Quiz page (`app/chapters/[id]/quiz/page.tsx`)** — Client Component:
```
serverFetch('/quizzes?chapter_id={id}') on load
→ render QuizForm (multiple choice)
→ on submit: clientFetch POST /quizzes/{id}/submit → QuizResult
→ if premium question: render AssessmentInput
  → on submit: clientFetch POST /premium/assessments/{id}/grade → AssessmentFeedback
  → on 403: render PremiumGate
```

**Dashboard (`app/dashboard/page.tsx`)** — RSC shell + Client sub-component:
```
serverFetch('/progress/{userId}') → ProgressDashboard (RSC)
→ LearningPathPanel (Client) — loads only when user clicks button
```

**Admin (`app/admin/page.tsx`)** — RSC:
```
serverFetch('/premium/usage/{userId}')
→ if 403: redirect('/dashboard')
→ if 200: render UsageTable
```

### 4. PremiumGate Component

Renders whenever backend returns 403. Shows:
- Lock icon + "Premium Feature" heading
- 2-sentence description of what the user is missing
- "Upgrade to Premium" CTA (for hackathon: a note to contact admin)

### 5. Backend Changes (2 files, additive only)

**`backend/app/core/config.py`** — append one field:
```python
cors_origins: str = "*"
```

**`backend/app/main.py`** — add after `app = FastAPI(...)`:
```python
from fastapi.middleware.cors import CORSMiddleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins.split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## Complexity Tracking

No constitution violations. No complexity table needed.

---

## Risk Register

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| shadcn/ui install conflicts with existing Tailwind config | Low | Build failure | Run `npx shadcn init` fresh in `webapp/`; no shared config with backend |
| RSC + Client Component boundary confusion causes hydration errors | Medium | Runtime errors in dev | Follow strict rule: data fetching in RSC, interactivity in Client Component; use `"use client"` only at leaf level |
| CORS misconfiguration blocks API calls in production | Medium | All API calls fail in prod | Test CORS in local dev first; use `allow_origins=["*"]` initially, then tighten to Vercel URL |
| `BACKEND_API_KEY` accidentally exposed in browser bundle | Low | Security issue | Ensure no `NEXT_PUBLIC_` prefix; verify with `next build` bundle analysis |

---

## Acceptance Gate (Post-Implementation)

- [ ] Chapter list loads at `/` without errors
- [ ] Free chapter renders full content; premium chapter shows PremiumGate
- [ ] Quiz submits and shows score; dashboard reflects completion
- [ ] Premium user sees AssessmentFeedback within 10 s
- [ ] Premium user sees LearningPathPanel on dashboard
- [ ] Free-tier user sees PremiumGate on premium features
- [ ] Admin user sees UsageTable at `/admin`; non-admin redirected
- [ ] `BACKEND_API_KEY` NOT visible in browser DevTools → Network tab headers
- [ ] Zero `openai` imports in `webapp/` (all LLM via backend)
- [ ] Backend test suite still passes: `pytest backend/tests/ -v`
- [ ] Vercel deploy succeeds; production chapter list loads
