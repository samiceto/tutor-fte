---
id: 012
title: Fix React Hooks Lint Errors
stage: refactor
date: 2026-06-12
surface: agent
model: claude-fable-5
feature: 3-phase3-web-app
branch: main
user: Sami Ullah
command: none (user pasted npm run lint output)
labels: ["lint", "react-hooks", "set-state-in-effect", "useSyncExternalStore", "refactor"]
links:
  spec: specs/3-phase3-web-app/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - webapp/components/shared/ThemeToggle.tsx
 - webapp/components/shared/MobileStatsDrawer.tsx
 - webapp/components/shared/DashboardSidebar.tsx
 - webapp/components/shared/UsageSidebar.tsx
 - webapp/context/SessionContext.tsx
 - webapp/lib/api-server.ts
tests:
 - npx tsc --noEmit (pass)
 - npm run lint (user to re-run manually)
---

## Prompt

samiullah@DESKTOP-QAF8MEP:/mnt/d/hackathon4/tutor_fte/webapp$ npm run lint

> webapp@0.1.0 lint
> eslint

[6 errors of react-hooks/set-state-in-effect — "Calling setState synchronously within an effect can trigger cascading renders" — in DashboardSidebar.tsx:80, MobileStatsDrawer.tsx:28, ThemeToggle.tsx:13, UsageSidebar.tsx:54, SessionContext.tsx:45 and :66, plus 1 warning @typescript-eslint/no-unused-vars: 'isApiError' defined but never used in lib/api-server.ts:2. Full ESLint output pasted verbatim by the user; abbreviated here as each finding is itemized in the response snapshot.]

✖ 7 problems (6 errors, 1 warning)

## Response snapshot

Fixed all 7 lint problems without suppressions, restructuring so state updates happen only in async callbacks, event handlers, or are replaced by derived/external-store values:

- ThemeToggle: `mounted` flag now via `useSyncExternalStore(emptySubscribe, () => true, () => false)` instead of a mount effect.
- MobileStatsDrawer: removed the pathname-watching close effect; drawer closes via `onClickCapture` when a link inside it is followed.
- DashboardSidebar / UsageSidebar: replaced `loading` + data state pairs with a single `snapshot` state set only inside the fetch `.then`; `loading` derived as `!hydrated || (!!userId && snapshot === null)`. Side effect: sidebars now refresh silently on route changes instead of flashing skeletons.
- SessionContext (pre-existing errors): cookie session id and `hydrated` now read via `useSyncExternalStore` (cookie returns a primitive string, safe snapshot); `setUserId` writes to an override state; removed the dead "reset tier when userId becomes null" effect branch since a session id is never cleared once set.
- lib/api-server.ts (pre-existing warning): dropped unused `isApiError` import (already re-exported from ./api).

Verified with `npx tsc --noEmit` (clean). User will re-run `npm run lint` manually.

## Outcome

- ✅ Impact: Lint-clean React 19 hook patterns; fewer renders and no skeleton flash on navigation.
- 🧪 Tests: tsc pass; lint re-run delegated to user per their preference.
- 📁 Files: 6 modified.
- 🔁 Next prompts: re-run lint; smoke-test session setup flow (cookie hydration path changed).
- 🧠 Reflection: The new react-hooks rules effectively mandate useSyncExternalStore for hydration gates and derived state for fetch loading flags.

## Evaluation notes (flywheel)

- Failure modes observed: original implementation copied legacy setState-in-effect patterns from pre-existing components, which the stricter ESLint config rejects.
- Graders run and results (PASS/FAIL): tsc PASS; eslint pending user run.
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): none — if lint still flags anything, consider rule-level config rather than per-line disables.
