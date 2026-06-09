# Research: Phase 3 — Full Web App (Next.js LMS Dashboard)

**Branch**: `3-phase3-web-app` | **Date**: 2026-05-15

---

## Decision 1: Next.js App Router with React Server Components

**Decision**: Use **Next.js 14+ with the App Router** and React Server Components (RSC)
as the default rendering strategy for all data-fetching pages.

**Rationale**:
- App Router is the current Next.js standard (Pages Router is legacy).
- RSC fetches backend data server-side at render time — no client-side loading flicker
  for chapter content, chapter lists, and progress data.
- `loading.tsx` and `error.tsx` co-located files provide automatic suspense-based
  loading and error states per route segment with zero extra code.
- Server Components call the FastAPI backend using `fetch()` with the API key in a
  server-only env var — the key never reaches the browser.
- Client Components (`"use client"`) are used only where user interaction requires
  in-browser state: quiz form submission, assessment text input, session setup.

**Page rendering strategy**:

| Page | Rendering | Why |
|------|-----------|-----|
| `/` (chapter list) | RSC | Static-ish list; server fetch on each request |
| `/chapters/[id]` | RSC | Chapter content + access check server-side |
| `/chapters/[id]/quiz` | Client Component | Interactive form with answer state |
| `/dashboard` | RSC shell + Client for AI panel | Progress is server; AI calls are user-initiated |
| `/admin` | RSC | Table data; no interactivity needed |

**Alternatives considered**:
- Next.js Pages Router: legacy, no RSC, worse DX — rejected
- Vite + React SPA: no SSR, slower initial load for content pages, requires separate BFF — rejected
- Remix: valid alternative but team already uses Next.js patterns, adds friction — rejected

---

## Decision 2: Tailwind CSS + shadcn/ui for Component Library

**Decision**: Use **Tailwind CSS** for utility-first styling and **shadcn/ui** for
pre-built accessible components (cards, buttons, badges, tables, progress bars, toasts).

**Rationale**:
- shadcn/ui components are copy-pasted into the project (not a heavy library); zero
  bundle bloat for unused components.
- LMS-specific UI needs (cards, progress bars, data tables, badges for free/premium)
  are all covered by shadcn/ui primitives.
- Tailwind's utility classes keep component files self-contained; no CSS module files.
- shadcn/ui uses Radix UI primitives under the hood — WAI-ARIA compliant accessibility
  by default, important for an educational platform.

**Key components used from shadcn/ui**:
`Card`, `Badge`, `Button`, `Progress`, `Table`, `Textarea`, `Alert`, `Skeleton`,
`Dialog` (premium upgrade modal), `Separator`, `ScrollArea`.

**Alternatives considered**:
- Material UI: heavy bundle, opinionated styling that conflicts with LMS aesthetics — rejected
- Chakra UI: requires React context provider, less composable than shadcn — rejected
- Custom CSS: too slow to build, inconsistent — rejected

---

## Decision 3: Cookie-Based Session (No OAuth)

**Decision**: Identify users via a **user ID stored in a browser cookie** (`tutor_user_id`).
On first visit, a `SessionSetup` modal prompts for a user ID or generates a UUID. No
email/password, no OAuth.

**Rationale**:
- Consistent with Phase 1 and Phase 2 which use `X-User-ID` header — no new auth
  mechanism is needed.
- The backend already validates tier via `users.tier`; the frontend only needs to pass
  the user ID.
- A UUID-based session is sufficient for a hackathon demo; judges can set their own user
  ID to test premium vs free flows.
- NextAuth or JWT adds significant complexity (database adapter, secret rotation,
  callback URLs) with no functional benefit at this scope.

**Implementation**:
- `lib/session.ts`: `getSession()` reads cookie via `cookies()` (server) or `document.cookie` (client).
- `context/SessionContext.tsx`: Client-side context provider wraps the app shell,
  makes `userId` and `userTier` available to all Client Components.
- `X-User-ID` header is injected into every backend API call from `lib/api.ts`.

**Alternatives considered**:
- NextAuth.js: feature-rich but over-engineered for a user-ID-based system — rejected
- JWT in localStorage: insecure, no server-side access — rejected
- URL param only: breaks on navigation, poor UX — rejected

---

## Decision 4: Centralised Backend API Client (`lib/api.ts`)

**Decision**: Create a single `lib/api.ts` module that wraps all backend `fetch()` calls,
injects `X-API-Key` and `X-User-ID` headers, handles 4xx/5xx errors uniformly, and
returns typed results using the TypeScript types defined in `lib/types.ts`.

**Rationale**:
- Single place to change the backend URL (`NEXT_PUBLIC_BACKEND_URL`).
- Centralised error handling: 403 → `PremiumRequired` error type (renders upgrade prompt),
  503 → `ServiceUnavailable` error type (renders retry message), 404 → not-found state.
- Both Server Components (`api.server.ts` variant using server-only env) and Client
  Components (`api.client.ts` using `NEXT_PUBLIC_BACKEND_URL`) call through the same
  interface.

**Alternatives considered**:
- Direct `fetch()` in each component: duplicates headers and error handling — rejected
- SWR/React Query: excellent for client-side caching but adds a dependency; RSC handles
  most data fetching server-side anyway — use only for the AI call polling — deferred

---

## Decision 5: Markdown Rendering for Chapter Content

**Decision**: Use **`react-markdown`** with `remark-gfm` to render chapter content
(which is stored as Markdown in R2).

**Rationale**:
- Chapter content is stored as Markdown strings (Phase 1 data model).
- `react-markdown` is the standard React Markdown renderer; `remark-gfm` adds GitHub
  Flavored Markdown (tables, code blocks, strikethrough).
- A `components` prop maps Markdown elements to Tailwind-styled HTML — headings,
  code blocks, and blockquotes render with consistent LMS typography.

**Alternatives considered**:
- `marked` + `dangerouslySetInnerHTML`: XSS risk if content ever contains user input — rejected
- MDX: over-engineered for read-only course content — rejected

---

## Decision 6: Backend CORS Configuration

**Decision**: Add **`CORSMiddleware`** to the existing FastAPI `backend/app/main.py`
with allowed origins controlled by a new `cors_origins` setting in `config.py`.

**Why this is the only required backend change for Phase 3**:
- All Phase 1 and Phase 2 API endpoints already exist; no new routes are needed.
- Browsers block cross-origin requests from Next.js (Vercel domain) to FastAPI (Fly.io)
  without CORS headers.
- Adding CORS is the minimum backend change — 3 lines in `main.py`.

**Configuration**:
```python
# backend/app/core/config.py  (append)
cors_origins: str = "*"   # override with "https://your-app.vercel.app" in production

# backend/app/main.py  (add before routers)
from fastapi.middleware.cors import CORSMiddleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins.split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)
```

**Alternatives considered**:
- Proxy all backend calls through Next.js API routes: adds latency, duplicates auth — rejected
- Hardcode `allow_origins=["*"]`: security risk in production; env var is better — rejected

---

## Decision 7: Deployment — Vercel (Next.js) + Fly.io (FastAPI, existing)

**Decision**: Deploy the Next.js webapp to **Vercel** (zero-config, automatic preview
deployments per branch) while the FastAPI backend remains on **Fly.io**.

**Environment variables for Vercel**:

| Variable | Value | Visibility |
|----------|-------|-----------|
| `NEXT_PUBLIC_BACKEND_URL` | `https://course-companion-fte.fly.dev` | Public (client-safe) |
| `BACKEND_API_KEY` | (same as backend `api_key` secret) | Server-only |

**Fly.io update**:
- Add `CORS_ORIGINS=https://your-app.vercel.app` to `fly secrets set`.
- No Dockerfile changes required.

**Alternatives considered**:
- Self-host Next.js on Fly.io alongside FastAPI: two services on one platform adds
  Dockerfile complexity, port management — rejected
- Static export (`next export`): loses RSC and server actions — rejected
