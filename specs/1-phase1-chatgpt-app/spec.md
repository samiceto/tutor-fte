# Feature Specification: Phase 1 — ChatGPT App with Zero-Backend-LLM

**Feature Branch**: `1-phase1-chatgpt-app`
**Created**: 2026-05-14
**Status**: Draft
**Input**: User description: "for step 1"

## Overview

Build the Phase 1 Course Companion FTE — a fully functional educational tutor accessible
through a ChatGPT App (OpenAI Apps SDK), backed by a purely deterministic FastAPI backend
that performs ZERO LLM inference. All intelligent tutoring behaviour (explanation,
Q&A, encouragement, path suggestion) is delegated entirely to ChatGPT. The backend
serves course content verbatim from Cloudflare R2, grades quizzes with an answer key,
and tracks student progress.

Course topic chosen: **Option B — Cloud-Native Python** (FastAPI, Containers, Kubernetes basics).

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Student Receives Course Content (Priority: P1)

A student opens the ChatGPT App and asks to learn about a topic or navigate to a chapter.
ChatGPT calls the backend Content API, receives the raw chapter text from Cloudflare R2,
and explains it at the student's level with analogies and examples.

**Why this priority**: Content delivery is the foundational capability; no other feature
works without it.

**Independent Test**: A student can ask "Teach me about Docker containers", receive an
explanation grounded in actual chapter content, and confirm the explanation matches the
chapter text served by `GET /chapters/{id}`.

**Acceptance Scenarios**:

1. **Given** a student has no prior session, **When** they request any chapter by name or
   topic, **Then** ChatGPT returns an explanation citing content from the backend chapter
   response within 5 seconds, with no hallucinated facts outside the chapter.
2. **Given** a chapter exists in Cloudflare R2, **When** the backend receives
   `GET /chapters/{id}`, **Then** it returns the full chapter text verbatim with HTTP 200
   in under 500 ms.
3. **Given** a chapter does not exist, **When** the backend receives
   `GET /chapters/{id}`, **Then** it returns HTTP 404 with a descriptive error message.

---

### User Story 2 — Student Navigates the Course (Priority: P1)

A student completes a chapter and asks "what's next?" or navigates to a previous chapter.
ChatGPT calls the Navigation API and suggests the optimal next step based on the returned
sequence data.

**Why this priority**: Navigation keeps students progressing through the course and is
required for sequential learning to work.

**Independent Test**: After completing Chapter 3, a student asks "what's next?"; ChatGPT
calls `GET /chapters/3/next`, receives Chapter 4 metadata, and presents it to the student.

**Acceptance Scenarios**:

1. **Given** a student is on Chapter N, **When** they request the next chapter,
   **Then** the backend returns Chapter N+1 metadata and ChatGPT presents it with a
   transition explanation.
2. **Given** a student is on Chapter N, **When** they request the previous chapter,
   **Then** the backend returns Chapter N-1 metadata.
3. **Given** a student is on the last chapter, **When** they request the next chapter,
   **Then** the backend returns a "course complete" signal and ChatGPT congratulates them.

---

### User Story 3 — Student Gets Grounded Q&A (Priority: P1)

A student asks a conceptual question. ChatGPT calls the Search API, retrieves the most
relevant sections from the backend, and answers using only that retrieved content —
no fabrication.

**Why this priority**: Grounded Q&A is the core tutoring interaction and prevents
hallucination, which would undermine educational trust.

**Independent Test**: A student asks "What is the difference between a container and a
virtual machine?"; the backend Search API returns relevant sections; ChatGPT's answer
is traceable to those sections.

**Acceptance Scenarios**:

1. **Given** a student asks a question matching course content, **When** ChatGPT calls
   `GET /search?q=<query>`, **Then** the backend returns the top 3 most relevant
   sections and ChatGPT constructs an answer using only those sections.
2. **Given** a student asks a question with no matching content, **When** the backend
   returns empty results, **Then** ChatGPT honestly states the topic is not covered in
   the current course.

---

### User Story 4 — Student Takes a Quiz (Priority: P2)

A student requests a quiz on a chapter. ChatGPT retrieves quiz questions from the backend,
presents them one at a time, collects the student's answers, submits to the backend for
grading, and explains both correct and incorrect answers.

**Why this priority**: Quizzes validate comprehension and close the learning loop;
grading must be deterministic (answer-key only, no LLM scoring).

**Independent Test**: A student completes a 5-question quiz; the backend grades each
answer with exact key matching; the student receives a score and per-question explanations
from ChatGPT.

**Acceptance Scenarios**:

1. **Given** a student requests a quiz, **When** ChatGPT calls
   `GET /quizzes/{chapter_id}`, **Then** the backend returns question text and answer
   options (without revealing the correct answer).
2. **Given** a student submits answers, **When** ChatGPT calls
   `POST /quizzes/{id}/submit` with the student's responses, **Then** the backend
   grades each answer against the stored key and returns a score + correct answers.
3. **Given** a student scores below 70%, **When** the quiz result is returned,
   **Then** ChatGPT encourages the student to review the chapter and retake the quiz.

---

### User Story 5 — Student's Progress Is Tracked (Priority: P2)

A student's chapter completions, quiz scores, and streaks are stored by the backend.
ChatGPT reads this data to celebrate milestones and motivate continued engagement.

**Why this priority**: Progress tracking enables personalised encouragement and allows
students to resume where they left off.

**Independent Test**: A returning student receives a "Welcome back! You completed 4 of
10 chapters" message grounded in data from `GET /progress/{user_id}`.

**Acceptance Scenarios**:

1. **Given** a student completes a chapter, **When** ChatGPT calls
   `PUT /progress/{user_id}`, **Then** the backend records the completion and returns
   the updated progress summary.
2. **Given** a student has a 3-day streak, **When** they start a session, **Then**
   ChatGPT retrieves the streak data and celebrates it verbally.
3. **Given** a student has not studied for 7 days, **When** they return, **Then**
   ChatGPT acknowledges the gap and encourages resumption without shame.

---

### User Story 6 — Freemium Access Gate (Priority: P3)

Free-tier students can access a subset of chapters and quizzes. Premium content is
gated. When a free-tier student hits a gate, ChatGPT explains the upgrade path
gracefully without being pushy.

**Why this priority**: The freemium model protects premium revenue; graceful gating
preserves user trust.

**Independent Test**: A free-tier student attempts to open Chapter 6 (premium);
`GET /access/check?chapter=6&user_id=X` returns `access_denied`; ChatGPT explains
the free tier includes Chapters 1–5 and invites the student to upgrade.

**Acceptance Scenarios**:

1. **Given** a free-tier student requests a premium chapter, **When** the backend
   returns `access_denied`, **Then** ChatGPT explains the limitation and describes
   the premium offering.
2. **Given** a premium student requests any chapter, **When** the backend returns
   `access_granted`, **Then** ChatGPT delivers the content without restriction.
3. **Given** an unauthenticated request, **When** the backend receives any protected
   API call, **Then** it returns HTTP 401 and ChatGPT prompts the student to log in.

---

### Edge Cases

- What happens when Cloudflare R2 is unavailable? Backend returns HTTP 503; ChatGPT
  apologises and suggests retrying.
- What happens when a student submits an empty quiz answer? Backend returns HTTP 422
  with validation error; ChatGPT prompts the student to answer all questions.
- What happens when a student asks a question entirely outside course scope? Search
  returns empty; ChatGPT stays grounded and redirects to course material.
- What happens when the same chapter is completed twice? Backend is idempotent;
  progress is not double-counted.
- What happens when a student's user ID is not found? Backend returns HTTP 404 for
  progress endpoints; ChatGPT initialises a new progress record.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Backend MUST serve chapter content verbatim from Cloudflare R2 via
  `GET /chapters/{id}` with no transformation or LLM processing.
- **FR-002**: Backend MUST provide sequential navigation via `GET /chapters/{id}/next`
  and `GET /chapters/{id}/previous`.
- **FR-003**: Backend MUST support keyword or embedding-vector search via
  `GET /search?q=<query>` returning the top N relevant sections.
- **FR-004**: Backend MUST serve quiz questions (without answers) via
  `GET /quizzes/{chapter_id}` and grade submissions via `POST /quizzes/{id}/submit`
  using a stored answer key — no LLM inference permitted.
- **FR-005**: Backend MUST record and retrieve student progress (completions, scores,
  streaks) via `PUT /progress/{user_id}` and `GET /progress/{user_id}`.
- **FR-006**: Backend MUST enforce freemium access control via `GET /access/check`
  returning `access_granted` or `access_denied` based on user tier.
- **FR-007**: Backend MUST perform ZERO LLM API calls. Any LLM call constitutes
  immediate Phase 1 disqualification.
- **FR-008**: ChatGPT App MUST be built with the OpenAI Apps SDK and communicate
  with the backend exclusively via HTTP REST calls.
- **FR-009**: All course content, quiz banks, and media assets MUST be pre-loaded into
  Cloudflare R2 before the ChatGPT App is deployed.
- **FR-010**: All API secrets and credentials MUST be stored in `.env` files (not
  committed) with `.env.example` committed as documentation.
- **FR-011**: Backend MUST return structured JSON responses for all endpoints.
- **FR-012**: Backend MUST validate all incoming request parameters and return HTTP
  422 with descriptive errors for invalid inputs.

### Key Entities

- **Chapter**: A unit of course content. Attributes: `id`, `title`, `content` (text),
  `order` (sequence number), `tier` (free | premium), `next_id`, `previous_id`.
- **Quiz**: A set of questions for a chapter. Attributes: `id`, `chapter_id`,
  `questions` (list of `{text, options[]}`), `answer_key` (server-side only, never
  exposed to client).
- **QuizSubmission**: A student's responses. Attributes: `quiz_id`, `user_id`,
  `answers`, `score`, `graded_at`.
- **StudentProgress**: Per-student tracking record. Attributes: `user_id`,
  `completed_chapters` (list), `quiz_scores` (map chapter→score), `streak_days`,
  `last_active_date`.
- **AccessPolicy**: Defines tier-based access rules. Attributes: `tier`
  (free | premium), `allowed_chapter_ids`.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All 6 required Phase 1 features (content delivery, navigation, Q&A,
  quizzes, progress tracking, freemium gate) are demonstrable end-to-end via the
  ChatGPT App within the hackathon deadline.
- **SC-002**: Backend code review and API audit confirm zero LLM API calls, zero
  summarization logic, and zero agent loops in the backend codebase.
- **SC-003**: A student can complete a full learning session — read a chapter, ask
  questions, take a quiz, and see progress — in under 10 minutes with no backend
  errors.
- **SC-004**: Backend API endpoints respond in under 500 ms at p95 for content,
  navigation, and progress requests under single-user load.
- **SC-005**: All quiz grading produces consistent results — the same answers always
  yield the same score (determinism verified across 100 submissions).
- **SC-006**: Free-tier students are correctly blocked from premium content 100% of
  the time (zero false-access events in testing).
- **SC-007**: All API endpoints are documented (request/response schemas), and
  `.env.example` is committed with no real secrets.

### Assumptions

- Course content (chapters, quizzes) for the chosen topic (Cloud-Native Python) will
  be authored and pre-loaded into Cloudflare R2 before integration testing begins.
- Student authentication/identity is provided via a user ID passed by the ChatGPT App;
  full OAuth/SSO is out of scope for Phase 1.
- Embedding-vector search (for FR-003) uses pre-computed embeddings stored in R2 or a
  lightweight vector index — no LLM is called at search time.
- The freemium split is Chapters 1–5 free, Chapters 6+ premium (adjustable via config).
