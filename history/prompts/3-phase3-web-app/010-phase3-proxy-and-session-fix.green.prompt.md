---
id: 010
title: Phase 3 proxy & session race fix
stage: green
date: 2026-05-16
surface: agent
model: claude-opus-4-7
feature: 3-phase3-web-app
branch: 4-agent-skills
user: samiullahmalik7474@gmail.com
command: /sp.implement
labels: [phase3, webapp, proxy, cors, session]
links:
  spec: specs/3-phase3-web-app/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - webapp/app/api/backend/[...path]/route.ts
  - webapp/lib/api.ts
  - webapp/context/SessionContext.tsx
  - webapp/components/shared/SessionSetup.tsx
  - webapp/app/chapters/[id]/quiz/page.tsx
  - backend/app/main.py
  - backend/app/core/config.py
tests:
  - manual: chapter list loads
  - manual: free chapter content renders
  - manual: premium chapter shows PremiumGate
  - manual: quiz loads via proxy
  - manual: dashboard shows progress
---

## Prompt

finish the proxy

## Response snapshot

Created a Next.js catch-all proxy route at `app/api/backend/[...path]/route.ts` that
forwards client-side requests to the FastAPI backend with the `X-API-Key` header
attached server-side, satisfying the Phase 3 rule that the key never enters the browser
bundle. Updated `lib/api.ts` to point `clientFetch` at `/api/backend` instead of the
absolute backend URL. Also fixed a SessionContext race where the user-setup modal
flashed on direct deep links by adding a `hydrated` flag and guarding `SessionSetup`
and the quiz page on it. Restarted backend with `--reload` to pick up the CORS
middleware. Verified end-to-end: chapter list, free chapter markdown, PremiumGate
on ch-006, quiz page loads questions via the proxy, dashboard shows progress.

## Outcome

- ✅ Impact: Client-side fetches now succeed without leaking the API key; race condition on first paint resolved.
- 🧪 Tests: Manual browser smoke tests across home, free/premium chapters, quiz, dashboard.
- 📁 Files: 1 new proxy route; 4 webapp files modified; backend already had CORS.
- 🔁 Next prompts: T043 deploy (Fly CORS update + Vercel deploy).
- 🧠 Reflection: Spec called for `clientFetch` to call the backend directly with `NEXT_PUBLIC_BACKEND_URL`, but that would require either exposing the API key or making the backend accept keyless browser requests. A proxy route is the architecturally honest fix.

## Evaluation notes (flywheel)

- Failure modes observed: stale Turbopack cache served a 404 for the new route until `.next/` was removed and dev server restarted; SessionContext race made deep links flash the setup modal.
- Graders run and results (PASS/FAIL): manual browser checks PASS for all five flows above.
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): wire the search bar to `/api/backend/search` and verify search results before deploy.
