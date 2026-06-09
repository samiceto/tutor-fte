# Quickstart: Phase 3 — Full Web App (Next.js LMS Dashboard)

**Branch**: `3-phase3-web-app` | **Date**: 2026-05-15

> **Prerequisites**: Phase 1 + Phase 2 backend running (local or Fly.io). Node.js 20+.

---

## 1. Apply Backend CORS Change

Add 2 lines to backend before starting:

```bash
# backend/app/core/config.py — add at end of Settings class:
# cors_origins: str = "*"

# backend/app/main.py — add after app = FastAPI(...):
# from fastapi.middleware.cors import CORSMiddleware
# app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True,
#                   allow_methods=["*"], allow_headers=["*"])

cd backend && uvicorn app.main:app --reload --port 8000
```

---

## 2. Bootstrap the Next.js Web App

```bash
# From repo root
npx create-next-app@latest webapp \
  --typescript \
  --tailwind \
  --app \
  --no-src-dir \
  --import-alias "@/*"

cd webapp

# Install dependencies
npm install react-markdown remark-gfm
npm install @radix-ui/react-dialog @radix-ui/react-progress @radix-ui/react-badge

# Install shadcn/ui CLI and initialise
npx shadcn@latest init
# When prompted: Default style → Default, Base colour → Slate, CSS variables → yes

# Add shadcn/ui components used in this project
npx shadcn@latest add card badge button progress table textarea alert skeleton
npx shadcn@latest add dialog separator scroll-area toast
```

---

## 3. Configure Environment

```bash
# webapp/.env.local  (git-ignored)
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
BACKEND_API_KEY=changeme

# webapp/.env.example  (committed)
NEXT_PUBLIC_BACKEND_URL=https://course-companion-fte.fly.dev
BACKEND_API_KEY=your-api-key-here
```

---

## 4. Start the Development Server

```bash
cd webapp
npm run dev
# Open http://localhost:3000
```

---

## 5. Smoke Tests (Manual)

### US1 — Chapter Reading

```
1. Open http://localhost:3000
   → Expect: list of chapters with free/premium badges
2. Click a free chapter
   → Expect: full chapter content with Prev/Next links
3. Click a premium chapter (as free-tier user)
   → Expect: PremiumGate upgrade prompt, no content visible
4. Use the search bar — type "container"
   → Expect: matching chapter sections appear within 2 seconds
```

### US2 — Quiz and Progress

```
1. Navigate to /chapters/ch-001/quiz
   → Expect: multiple-choice questions rendered
2. Select answers and submit
   → Expect: score displayed, correct/incorrect answers highlighted
3. Visit /dashboard
   → Expect: ch-001 shown in completed list with quiz score
4. Check streak counter visible
```

### US3 — Premium AI Features

```
# First promote a test user to premium in SQLite:
sqlite3 backend/tutor.db "UPDATE users SET tier='premium' WHERE user_id='test-user-01';"

# Set session cookie to premium user:
# In browser DevTools → Application → Cookies → set tutor_user_id = test-user-01

1. Navigate to a quiz with a free-form assessment question
   → Expect: text area input visible for premium user
2. Type an answer and submit
   → Expect: feedback card appears with score, correct/missing elements, explanation
3. Visit /dashboard and click "Get Recommendations"
   → Expect: 3–5 chapter recommendation cards with rationale appear
4. Set cookie to a free-tier user and attempt the assessment
   → Expect: PremiumGate shown, no LLM call made
```

### US4 — Admin Dashboard

```
# Set session cookie to admin user ID
1. Navigate to /admin
   → Expect: usage table with user IDs, call counts, token totals, cost
2. Click a user row
   → Expect: per-call breakdown with feature, timestamp, cost
3. Set cookie to non-admin user and navigate to /admin
   → Expect: redirected to /dashboard with access-denied message
```

---

## 6. Zero-LLM Audit (Phase 1 routes unchanged)

```bash
# Backend audit — no openai calls in Phase 1 routers
grep -r "openai\|anthropic" \
  backend/app/routers/chapters.py \
  backend/app/routers/quizzes.py \
  backend/app/routers/progress.py \
  backend/app/routers/search.py \
  backend/app/routers/access.py
# Must return nothing

# Frontend audit — no direct LLM calls in Next.js
grep -r "openai\|anthropic" webapp/
# Must return nothing (all LLM calls go through backend /premium/* routes)
```

---

## 7. Run Backend Tests (Ensure No Regression)

```bash
cd backend && pytest tests/ -v
# All Phase 1 + Phase 2 tests must pass
```

---

## 8. Deploy

### Backend (Fly.io — add CORS secret)

```bash
fly secrets set CORS_ORIGINS="https://your-app.vercel.app"
fly deploy
```

### Frontend (Vercel)

```bash
cd webapp
npx vercel --prod
# Set environment variables in Vercel dashboard:
#   NEXT_PUBLIC_BACKEND_URL = https://course-companion-fte.fly.dev
#   BACKEND_API_KEY = <your api key>
```

### Verify production

```bash
# Chapter list loads
curl https://your-app.vercel.app

# CORS works from browser
# Open DevTools Network tab → navigate to chapter → no CORS errors in console
```
