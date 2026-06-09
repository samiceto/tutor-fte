# Data Model: Phase 3 — Full Web App (Next.js LMS Dashboard)

**Branch**: `3-phase3-web-app` | **Date**: 2026-05-15

---

## Data Storage (No New Tables)

Phase 3 introduces no new database tables. All persistent data is owned by the existing
Phase 1 + Phase 2 backend. The frontend reads and writes via API calls only.

| Store | Owner | Phase 3 Access |
|-------|-------|----------------|
| SQLite — `users`, `student_progress`, `quiz_submissions` | Phase 1 backend | Read via `/chapters`, `/progress`, `/quizzes` endpoints |
| SQLite — `hybrid_usage`, `assessment_submissions` | Phase 2 backend | Read via `/premium/usage` endpoint |
| Cloudflare R2 — chapters, quizzes | Phase 1 backend | Read via `/chapters/{id}`, `/quizzes` endpoints |
| Browser cookie (`tutor_user_id`) | Next.js frontend | Written on first visit; sent as `X-User-ID` header |
| Next.js server cache (fetch cache) | Next.js runtime | Chapter list + chapter content cached for 60 s |

---

## Frontend TypeScript Types (`webapp/lib/types.ts`)

These types mirror the existing backend Pydantic schemas. No new backend schemas needed.

### From Phase 1 Backend

```typescript
// Chapter listing item (stripped of full content)
interface ChapterMeta {
  id: string;
  title: string;
  order: number;
  tier: "free" | "premium";
  next_id: string | null;
  previous_id: string | null;
  tags: string[];
}

// Full chapter with content
interface Chapter extends ChapterMeta {
  content: string;   // Full Markdown text
}

// Individual quiz question (answer_key stripped by backend)
interface QuizQuestion {
  index: number;
  text: string;
  options: string[];  // ["A: ...", "B: ...", ...]
}

interface Quiz {
  id: string;
  chapter_id: string;
  questions: QuizQuestion[];
  passing_score: number;
}

// Quiz submission result
interface QuizResult {
  quiz_id: string;
  score: number;           // 0–100
  correct_indices: number[];
  submitted_at: string;
}

// Progress record for a user
interface ProgressSummary {
  user_id: string;
  completed_chapters: CompletedChapter[];
  streak_days: number;
  completion_percent: number;
}

interface CompletedChapter {
  chapter_id: string;
  chapter_title: string;
  completed_at: string;
  quiz_score: number | null;
}

// Access check response
interface AccessCheck {
  allowed: boolean;
  reason?: string;       // "premium_required" | "not_found"
  upgrade_url?: string;
}

// Search result
interface SearchResult {
  chapter_id: string;
  chapter_title: string;
  section_text: string;
  score: number;
}
```

### From Phase 2 Backend (Premium)

```typescript
// LLM grading request
interface GradeRequest {
  question_index: number;
  answer_text: string;   // 1–2000 chars
}

// LLM grading response
interface GradeResponse {
  quiz_id: string;
  question_index: number;
  score: number;
  correct_elements: string[];
  missing_elements: string[];
  explanation: string;
  estimated_cost_usd: number;
}

// Learning path recommendation item
interface ChapterRecommendation {
  chapter_id: string;
  chapter_title: string;
  rationale: string;
}

interface LearningPathResponse {
  user_id: string;
  recommendations: ChapterRecommendation[];
  estimated_cost_usd: number;
}

// Usage record (admin)
interface UsageRecord {
  id: number;
  feature: "assessments" | "learning_path";
  prompt_tokens: number;
  completion_tokens: number;
  estimated_cost_usd: number;
  created_at: string;
}

interface UsageResponse {
  user_id: string;
  total_cost_usd: number;
  records: UsageRecord[];
}
```

### Frontend-Only Types

```typescript
// Session stored in cookie / context
interface UserSession {
  userId: string;
  userTier: "free" | "premium" | null;  // null = not yet fetched
}

// API error types (mapped from HTTP status codes)
type ApiError =
  | { type: "premium_required"; message: string }
  | { type: "not_found"; message: string }
  | { type: "llm_unavailable"; message: string }
  | { type: "backend_unavailable"; message: string }
  | { type: "validation_error"; message: string };

// Quiz form state (client component)
interface QuizFormState {
  answers: Record<number, string>;  // { questionIndex: selectedOption }
  submitted: boolean;
  result: QuizResult | null;
}
```

---

## Frontend Page → Backend API Mapping

| Page | Backend Calls | Notes |
|------|--------------|-------|
| `/` | `GET /chapters` | Lists all chapters; RSC fetch |
| `/chapters/[id]` | `GET /chapters/{id}`, `GET /access/check?chapter_id={id}` | RSC; 403 → renders PremiumGate |
| `/chapters/[id]/quiz` | `GET /quizzes?chapter_id={id}`, `POST /quizzes/{id}/submit` | Client component for interactivity |
| `/chapters/[id]/quiz` (premium) | `POST /premium/assessments/{quiz_id}/grade` | Client component; only if free-form question |
| `/dashboard` | `GET /progress/{user_id}` | RSC for progress data |
| `/dashboard` (premium) | `GET /premium/learning-path/{user_id}/recommend` | Client component; user-initiated |
| `/admin` | `GET /premium/usage/{user_id}` | RSC; redirects non-admin to /dashboard |
| Search bar | `GET /search?q={query}` | Client component; debounced 300 ms |

---

## Next.js Project Structure (`webapp/`)

```text
webapp/
├── app/
│   ├── layout.tsx              # Root layout: SessionProvider, nav, toast provider
│   ├── page.tsx                # Chapter listing home (RSC)
│   ├── loading.tsx             # Skeleton loader for home
│   ├── error.tsx               # Root error boundary
│   ├── chapters/
│   │   └── [id]/
│   │       ├── page.tsx        # Chapter reader (RSC)
│   │       ├── loading.tsx     # Skeleton loader
│   │       └── quiz/
│   │           └── page.tsx    # Quiz + assessment (Client Component)
│   ├── dashboard/
│   │   ├── page.tsx            # Progress dashboard (RSC shell)
│   │   └── loading.tsx
│   └── admin/
│       └── page.tsx            # Admin usage table (RSC)
│
├── components/
│   ├── chapter/
│   │   ├── ChapterList.tsx         # Chapter cards with free/premium badge
│   │   ├── ChapterReader.tsx       # react-markdown renderer with Tailwind prose
│   │   └── NavigationBar.tsx       # Prev/Next chapter links
│   ├── quiz/
│   │   ├── QuizForm.tsx            # Multiple-choice form (Client)
│   │   ├── QuizResult.tsx          # Score + answer breakdown display
│   │   └── AssessmentInput.tsx     # Free-form textarea + submit (Client, premium)
│   ├── progress/
│   │   ├── ProgressDashboard.tsx   # Completion %, streak, chapter list
│   │   └── LearningPathPanel.tsx   # Recommendations panel (Client, on-demand)
│   ├── premium/
│   │   ├── PremiumGate.tsx         # Upgrade prompt overlay
│   │   └── AssessmentFeedback.tsx  # Score + elements + explanation card
│   ├── admin/
│   │   └── UsageTable.tsx          # Per-user AI usage data table
│   └── shared/
│       ├── SearchBar.tsx           # Debounced search (Client)
│       ├── LoadingSpinner.tsx      # Spinner for async operations
│       ├── ErrorMessage.tsx        # User-friendly error display
│       └── SessionSetup.tsx        # First-visit user ID modal (Client)
│
├── context/
│   └── SessionContext.tsx          # userId + userTier, available to Client Components
│
├── lib/
│   ├── api.ts                      # Backend fetch wrapper (server + client variants)
│   ├── session.ts                  # Cookie read/write helpers
│   └── types.ts                    # TypeScript types (all the above)
│
├── .env.example                    # NEXT_PUBLIC_BACKEND_URL, BACKEND_API_KEY
├── next.config.ts
├── tailwind.config.ts
├── components.json                 # shadcn/ui config
├── package.json
└── tsconfig.json
```

---

## Environment Variables (`webapp/.env.example`)

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_BACKEND_URL` | Yes | FastAPI backend URL (e.g. `https://course-companion-fte.fly.dev`) |
| `BACKEND_API_KEY` | Yes | `X-API-Key` value for server-side backend calls (never sent to browser) |

---

## Backend Changes Required (Minimal — Phase 3 only touches 2 Phase 1 files)

| File | Change | Why |
|------|--------|-----|
| `backend/app/core/config.py` | Add `cors_origins: str = "*"` field | Controlled CORS config via env |
| `backend/app/main.py` | Add `CORSMiddleware` before router registration | Allow Next.js → FastAPI cross-origin requests |

No database migrations. No new API endpoints. No Phase 1/2 router changes.
