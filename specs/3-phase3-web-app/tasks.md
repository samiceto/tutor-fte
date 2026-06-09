# Tasks: Phase 3 — Full Web App (Next.js LMS Dashboard)

**Input**: Design documents from `/specs/3-phase3-web-app/`
**Branch**: `3-phase3-web-app`
**Date**: 2026-05-15

**Tests**: Not included — Phase 3 is a visual/interactive UI; coverage is via manual
smoke tests documented in `quickstart.md`. Backend test suite (Phase 1 + Phase 2)
must remain green throughout.

**Organization**: Tasks grouped by user story. Setup and Foundational phases build
shared infrastructure; each user story phase (3–6) is independently deliverable.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: US1 = Chapter Reading, US2 = Quizzes & Progress, US3 = Premium AI, US4 = Admin

---

## Phase 1: Setup (Project Bootstrap + Backend CORS)

**Purpose**: Initialize the Next.js project, install dependencies, and apply the two
required backend changes. No user story work until this phase is complete.

- [X] T001 Bootstrap Next.js 14 app: run `npx create-next-app@latest webapp --typescript --tailwind --app --no-src-dir --import-alias "@/*"` from repo root
- [X] T002 [P] Install frontend dependencies in `webapp/`: `npm install react-markdown remark-gfm` and `npm install cookie`
- [X] T003 [P] Initialise shadcn/ui in `webapp/`: run `npx shadcn@latest init` (style: Default, colour: Slate, CSS vars: yes), then add components: `npx shadcn@latest add card badge button progress table textarea alert skeleton dialog separator scroll-area toast`
- [X] T004 [P] Create `webapp/.env.example` with `NEXT_PUBLIC_BACKEND_URL=https://course-companion-fte.fly.dev` and `BACKEND_API_KEY=your-api-key-here`
- [X] T005 [P] Create `webapp/.env.local` (git-ignored) with `NEXT_PUBLIC_BACKEND_URL=http://localhost:8000` and `BACKEND_API_KEY=changeme`
- [X] T006 [P] Add `cors_origins: str = "*"` field to `Settings` class in `backend/app/core/config.py`
- [X] T007 [P] Add `CORSMiddleware` to `backend/app/main.py` immediately after `app = FastAPI(...)`: import `CORSMiddleware`, call `app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins.split(","), allow_credentials=True, allow_methods=["*"], allow_headers=["*"])`

**Checkpoint**: `npm run dev` starts at `http://localhost:3000` (Next.js default page visible); backend starts with no CORS errors; `GET http://localhost:8000/chapters` returns data with CORS headers present.

---

## Phase 2: Foundational (Shared Infrastructure)

**Purpose**: Types, API client, session management, root layout, and shared UI components
required by ALL user stories. Nothing story-specific belongs here.

**⚠️ CRITICAL**: No user story implementation can begin until this phase is complete.

- [X] T008 Create `webapp/lib/types.ts` with all TypeScript interfaces from data-model.md: `ChapterMeta`, `Chapter`, `QuizQuestion`, `Quiz`, `QuizResult`, `ProgressSummary`, `CompletedChapter`, `AccessCheck`, `SearchResult`, `GradeRequest`, `GradeResponse`, `ChapterRecommendation`, `LearningPathResponse`, `UsageRecord`, `UsageResponse`, `UserSession`, `ApiError`
- [X] T009 Create `webapp/lib/session.ts` with three helpers: `getServerSession()` (reads `tutor_user_id` cookie via Next.js `cookies()` — server-only), `getClientSession()` (reads `document.cookie` — browser only), `setSession(userId: string)` (writes cookie with 30-day expiry)
- [X] T010 Create `webapp/lib/api.ts` with `serverFetch<T>(path, options?)` (injects `X-API-Key` from `process.env.BACKEND_API_KEY` and `X-User-ID` from `getServerSession()`) and `clientFetch<T>(path, userId, options?)` (uses `NEXT_PUBLIC_BACKEND_URL`); both map HTTP 403→`premium_required`, 503→`llm_unavailable`, 404→`not_found`, network error→`backend_unavailable` into typed `ApiError`
- [X] T011 Create `webapp/context/SessionContext.tsx` — `"use client"` provider reading `tutor_user_id` cookie on mount; exposes `{ userId, userTier, setUserId }` via `useSession()` hook; calls `GET /access/check` to resolve `userTier` after userId is set
- [X] T012 [P] Create `webapp/components/shared/LoadingSpinner.tsx` — centered animated spinner using Tailwind `animate-spin`; accepts optional `className` prop
- [X] T013 [P] Create `webapp/components/shared/ErrorMessage.tsx` — accepts `error: ApiError | null` prop; renders a shadcn `Alert` with appropriate message per error type; shows retry suggestion for `llm_unavailable` and `backend_unavailable`
- [X] T014 [P] Create `webapp/components/premium/PremiumGate.tsx` — shadcn `Card` with lock icon, "Premium Feature" heading, one-sentence description prop, and "Upgrade to Premium" CTA (links to `/upgrade` or shows contact-admin note); accepts `featureName: string` prop
- [X] T015 [P] Create `webapp/components/shared/SessionSetup.tsx` — `"use client"` modal (`Dialog` from shadcn/ui) shown when no `tutor_user_id` cookie exists; UUID-generation button + manual input field; on confirm calls `setSession()` and reloads
- [X] T016 Create `webapp/app/layout.tsx` — root layout: wraps children in `SessionContext.Provider`, includes top navigation bar (course title, dashboard link, admin link), renders `<Toaster />` for shadcn toasts, includes `SessionSetup` modal, sets `<html lang="en">`

**Checkpoint**: `npm run dev` shows the app with the nav bar; visiting any page shows `SessionSetup` modal if no cookie; setting a cookie dismisses it.

---

## Phase 3: User Story 1 — Chapter Reading & Navigation (Priority: P1) 🎯 MVP

**Goal**: Student can browse the chapter list, read chapter content, and navigate
between chapters via the web UI. Free-tier students see PremiumGate on locked chapters.

**Independent Test**: Open the web app → see chapter list with free/premium badges → click
a free chapter → read full content → click Next → arrive at next chapter. Click a premium
chapter as a free-tier user → see upgrade prompt, no content visible.

- [X] T017 [P] [US1] Create `webapp/components/chapter/ChapterList.tsx` — receives `chapters: ChapterMeta[]` prop; renders shadcn `Card` grid; each card shows title, order number, `Badge` (free=green / premium=yellow); entire card is a link to `/chapters/{id}`
- [X] T018 [P] [US1] Create `webapp/components/chapter/ChapterReader.tsx` — receives `content: string` prop (Markdown); renders with `ReactMarkdown` + `remarkGfm` plugin; applies Tailwind `prose prose-slate max-w-none` class for typography
- [X] T019 [P] [US1] Create `webapp/components/chapter/NavigationBar.tsx` — receives `previousId: string | null` and `nextId: string | null` props; renders Prev/Next shadcn `Button` links; disabled state when null
- [X] T020 [P] [US1] Create `webapp/components/shared/SearchBar.tsx` — `"use client"` component; `<input>` with 300 ms debounce; calls `clientFetch('/search?q={query}&limit=5')` on change; shows `SearchResult[]` as dropdown list with chapter title + section excerpt; clears on selection
- [X] T021 [US1] Create `webapp/app/page.tsx` — RSC home page: call `serverFetch<ChapterMeta[]>('/chapters')`; render `<ChapterList chapters={data} />` with page heading "Cloud-Native Python Course"; include `<SearchBar />` at top
- [X] T022 [US1] Create `webapp/app/loading.tsx` — skeleton grid of 6 `Card` placeholders using shadcn `Skeleton` component (matches chapter card dimensions)
- [X] T023 [US1] Create `webapp/app/error.tsx` — `"use client"` error boundary; renders `<ErrorMessage>` with "Service temporarily unavailable" and a Retry button that calls `reset()`
- [X] T024 [US1] Create `webapp/app/chapters/[id]/page.tsx` — RSC: call `serverFetch<Chapter>('/chapters/{id}')` and `serverFetch<AccessCheck>('/access/check?chapter_id={id}')`; if `!access.allowed` render `<PremiumGate featureName="This Chapter" />`; else render `<ChapterReader content={chapter.content} />` wrapped with `<NavigationBar previousId={...} nextId={...} />`
- [X] T025 [US1] Create `webapp/app/chapters/[id]/loading.tsx` — skeleton with one large `Skeleton` block (chapter body) + two smaller ones (nav buttons)

**Checkpoint**: `GET /` shows chapter list; clicking a free chapter shows content with Markdown rendered; Next/Prev navigation works; searching "docker" shows results; premium chapter shows PremiumGate for free-tier session cookie.

---

## Phase 4: User Story 2 — Quizzes & Progress Tracking (Priority: P2)

**Goal**: Student takes a chapter quiz, sees score with correct/incorrect breakdown,
and views a progress dashboard showing completion %, streak, and per-chapter history.

**Independent Test**: Navigate to `/chapters/ch-001/quiz` → answer all questions → submit
→ see score result with highlighted answers → visit `/dashboard` → see ch-001 marked
complete with the quiz score.

- [X] T026 [P] [US2] Create `webapp/components/quiz/QuizForm.tsx` — `"use client"` component; receives `quiz: Quiz` and `onSubmit: (answers: string[]) => void` props; renders each question with `radio` buttons for options (shadcn style); disables Submit until all questions answered; shows loading state during submission
- [X] T027 [P] [US2] Create `webapp/components/quiz/QuizResult.tsx` — receives `result: QuizResult` and `quiz: Quiz` props; shows score with shadcn `Progress` bar and pass/fail `Badge`; lists each question with correct answer highlighted green and selected wrong answer in red
- [X] T028 [P] [US2] Create `webapp/components/progress/ProgressDashboard.tsx` — receives `progress: ProgressSummary` prop; renders: overall completion `Progress` bar with percentage, streak counter with flame icon, scrollable list of `CompletedChapter` rows showing chapter title + quiz score + date; empty state if no completed chapters
- [X] T029 [US2] Create `webapp/app/chapters/[id]/quiz/page.tsx` — `"use client"` component: on mount call `clientFetch<Quiz>('/quizzes?chapter_id={id}')`; render `<QuizForm>` until submission; on submit call `clientFetch<QuizResult>('POST /quizzes/{id}/submit', { answers })`; on success replace form with `<QuizResult>`; on error render `<ErrorMessage>`
- [X] T030 [US2] Create `webapp/app/dashboard/page.tsx` — RSC: read `userId` from `getServerSession()`; call `serverFetch<ProgressSummary>('/progress/{userId}')`; render `<ProgressDashboard progress={data} />`; if no session redirect to home with toast "Set up your session first"
- [X] T031 [US2] Create `webapp/app/dashboard/loading.tsx` — skeleton with three `Skeleton` rows matching progress dashboard layout

**Checkpoint**: Complete quiz via web UI → score screen shows → `/dashboard` reflects completion → streak increments on second day.

---

## Phase 5: User Story 3 — Premium AI Features (Priority: P3)

**Goal**: Premium students submit free-form answers via web UI and receive AI feedback.
They also get personalised chapter recommendations on-demand from their dashboard.

**Independent Test**: As premium user → navigate to quiz → see free-form text area →
type answer → submit → feedback card appears within 10 s with score + explanation.
Then visit dashboard → click "Get Recommendations" → 3–5 chapter cards appear.

- [X] T032 [P] [US3] Create `webapp/components/quiz/AssessmentInput.tsx` — `"use client"` component; `<Textarea>` (shadcn) with real-time character counter (n/2000); Submit button disabled when empty or >2000 chars; loading spinner during call; preserves answer text on error; accepts `onSubmit: (answer: string) => void` and `loading: boolean` props
- [X] T033 [P] [US3] Create `webapp/components/premium/AssessmentFeedback.tsx` — receives `feedback: GradeResponse` prop; renders shadcn `Card` with: score `Badge` (colour-coded: ≥80=green, 40–79=yellow, <40=red), "What you got right" list with checkmark icons, "What was missing" list with X icons, explanation paragraph, cost footnote (`estimated_cost_usd` formatted as $0.000X)
- [X] T034 [P] [US3] Create `webapp/components/progress/LearningPathPanel.tsx` — `"use client"` component; "Get Recommendations" `Button`; on click calls `clientFetch<LearningPathResponse>('/premium/learning-path/{userId}/recommend')`; on 403 renders `<PremiumGate featureName="Adaptive Learning Path" />`; on 200 renders 3–5 shadcn `Card` items each showing chapter title + rationale; loading spinner during call
- [X] T035 [US3] Wire `AssessmentInput` and `AssessmentFeedback` into `webapp/app/chapters/[id]/quiz/page.tsx` — after `QuizResult` is shown, if quiz has a free-form question (detect by question type flag or add a boolean prop), render `<AssessmentInput>`; on submit call `clientFetch<GradeResponse>('POST /premium/assessments/{quizId}/grade', body)`; on 200 render `<AssessmentFeedback>`; on 403 render `<PremiumGate featureName="AI Assessment Grading" />`; on 503 show retry state preserving answer
- [X] T036 [US3] Wire `LearningPathPanel` into `webapp/app/dashboard/page.tsx` — add `<LearningPathPanel userId={userId} />` as a client sub-component below `<ProgressDashboard>` (RSC boundary is fine; LearningPathPanel is fully client-side)

**Checkpoint**: Premium cookie → quiz page shows `AssessmentInput` below quiz → submit answer → `AssessmentFeedback` card renders with score and explanation. Dashboard shows "Get Recommendations" button → click → recommendation cards appear. Free-tier cookie → both show `PremiumGate`.

---

## Phase 6: User Story 4 — Admin Usage Dashboard (Priority: P4)

**Goal**: Admin user views per-user AI call history and estimated cost in a table.
Non-admins are redirected away.

**Independent Test**: Set session cookie to admin user ID → visit `/admin` → table shows
all users with hybrid AI calls, their token totals, and cost. Set cookie to non-admin →
visit `/admin` → redirect to `/dashboard` with access-denied toast.

- [X] T037 [US4] Create `webapp/components/admin/UsageTable.tsx` — receives `usageByUser: UsageResponse[]` prop; renders shadcn `Table` with columns: User ID, Feature calls (count), Total tokens, Estimated cost ($); click a row to expand an inline `detail` showing per-call breakdown (feature, timestamp, cost per call)
- [X] T038 [US4] Create `webapp/app/admin/page.tsx` — RSC: read `userId` from `getServerSession()`; call `serverFetch<UsageResponse>('/premium/usage/{userId}')`; if result is `ApiError` type `forbidden` → `redirect('/dashboard')` and set a toast cookie; else render `<UsageTable>`

**Checkpoint**: Admin user ID → `/admin` shows usage table with token/cost data. Non-admin → redirected to `/dashboard`.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: End-to-end validation, zero-LLM audit, backend regression, and production deploy.

- [X] T039 Run all manual smoke tests from `specs/3-phase3-web-app/quickstart.md` sections 5.1–5.4 against local running stack (backend on :8000, webapp on :3000)
- [X] T040 [P] Zero-LLM audit — verify no `openai` or `anthropic` imports in `webapp/`: `grep -r "openai\|anthropic" webapp/` must return nothing; all LLM calls go through backend `/premium/*` routes
- [X] T041 [P] Run backend regression suite: `cd backend && pytest tests/ -v` — all Phase 1 + Phase 2 tests must pass (no regressions from CORS addition)
- [X] T042 [P] Verify `BACKEND_API_KEY` is not exposed in browser: run `npm run build` in `webapp/`; inspect `.next/` for any occurrence of the API key string — must not appear
- [ ] T043 Deploy: run `fly secrets set CORS_ORIGINS="https://your-app.vercel.app" && fly deploy` to update backend CORS; then `cd webapp && npx vercel --prod` with `NEXT_PUBLIC_BACKEND_URL` and `BACKEND_API_KEY` set in Vercel dashboard

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — **BLOCKS all user stories**
- **US1 (Phase 3)**: Depends on Foundational only — no dependency on US2/US3/US4
- **US2 (Phase 4)**: Depends on Foundational only — independent of US1 (though quiz page builds on chapter page route pattern)
- **US3 (Phase 5)**: Depends on Foundational + US2 (wires into quiz page and dashboard built in US2)
- **US4 (Phase 6)**: Depends on Foundational only — fully independent
- **Polish (Phase 7)**: Depends on all user stories complete

### User Story Dependencies

- **US1 (P1)**: Fully independent after Phase 2
- **US2 (P2)**: Fully independent after Phase 2; quiz page at same route as US1 chapter page but separate file (`quiz/page.tsx`)
- **US3 (P3)**: Wires into US2's quiz page and dashboard page — US2 MUST be complete first
- **US4 (P4)**: Fully independent after Phase 2

### Within Each User Story

- Shared components (ChapterList, QuizForm, etc.) before page files that import them
- `lib/types.ts` → `lib/api.ts` → all components (Foundational chain)
- RSC pages after their component dependencies are built

### Parallel Opportunities

- T002–T007 (Setup) all run in parallel after T001
- T009–T015 (Foundational) can mostly run in parallel after T008 (`types.ts`)
- T017–T020 (US1 components) all run in parallel before T021–T025 (US1 pages)
- T026–T028 (US2 components) run in parallel before T029–T031 (US2 pages)
- T032–T034 (US3 components) run in parallel before T035–T036 (US3 wiring)
- T040–T042 (Polish checks) run in parallel

---

## Parallel Example: Phase 2 Foundational

```bash
# After T008 (types.ts) completes, run in parallel:
Task T009: "Create webapp/lib/session.ts"
Task T010: "Create webapp/lib/api.ts"    # depends on types.ts

# After T009 + T010 complete, run in parallel:
Task T011: "Create webapp/context/SessionContext.tsx"
Task T012: "Create webapp/components/shared/LoadingSpinner.tsx"
Task T013: "Create webapp/components/shared/ErrorMessage.tsx"
Task T014: "Create webapp/components/premium/PremiumGate.tsx"
Task T015: "Create webapp/components/shared/SessionSetup.tsx"
```

## Parallel Example: User Story 1

```bash
# All US1 components in parallel:
Task T017: "Create ChapterList.tsx"
Task T018: "Create ChapterReader.tsx"
Task T019: "Create NavigationBar.tsx"
Task T020: "Create SearchBar.tsx"

# Then US1 pages sequentially (import the components above):
Task T021: "Create app/page.tsx"
Task T022: "Create app/loading.tsx"
Task T023: "Create app/error.tsx"
Task T024: "Create app/chapters/[id]/page.tsx"
Task T025: "Create app/chapters/[id]/loading.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001–T007)
2. Complete Phase 2: Foundational (T008–T016) ← CRITICAL gate
3. Complete Phase 3: US1 (T017–T025)
4. **STOP and VALIDATE**: Manual smoke test — chapter list, chapter reader, PremiumGate
5. Deploy MVP if ready (chapter browsing only)

### Incremental Delivery

1. Setup + Foundational → skeleton web app with nav
2. US1 complete → chapter reading + navigation live
3. US2 complete → quiz + progress dashboard live (full free-tier learning loop)
4. US3 complete → premium AI features live in web UI
5. US4 complete → admin cost dashboard live
6. Polish → deploy, audit, verify

### Total Task Count: 43 tasks

| Phase | Tasks | Parallelizable |
|-------|-------|---------------|
| Phase 1: Setup | T001–T007 | T002–T007 after T001 |
| Phase 2: Foundational | T008–T016 | T009–T015 after T008; T016 after T011 |
| Phase 3: US1 | T017–T025 | T017–T020 in parallel; T021–T025 sequential |
| Phase 4: US2 | T026–T031 | T026–T028 in parallel; T029–T031 sequential |
| Phase 5: US3 | T032–T036 | T032–T034 in parallel; T035–T036 after US2 |
| Phase 6: US4 | T037–T038 | T037 before T038 |
| Phase 7: Polish | T039–T043 | T040–T042 in parallel; T043 after all |

---

## Notes

- `[P]` tasks operate on different files with no incomplete dependencies
- No automated test tasks — Phase 3 is a visual UI; smoke tests in `quickstart.md`
- US3 is the only story with a dependency on another story (US2) — all others independent
- All `"use client"` components accept data as props from RSC parents; data fetching stays in RSC
- Never import `BACKEND_API_KEY` in any `"use client"` file — server-only
- Commit after each Phase checkpoint
