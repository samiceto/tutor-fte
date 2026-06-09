# Feature Specification: Phase 3 — Full Web App (LMS Dashboard)

**Feature Branch**: `3-phase3-web-app`
**Created**: 2026-05-15
**Status**: Draft
**Input**: User description: "for step 3"

---

## Overview

Phase 3 delivers a standalone, full-featured web application that replaces the ChatGPT
App frontend with a purpose-built Learning Management System (LMS) dashboard. Students
and admins access all course features — content, quizzes, progress tracking, premium
AI assessments, and adaptive recommendations — through a browser-based interface without
needing any AI assistant.

**Architecture**:
```
Web Browser
 ↓
Web App (LMS Dashboard)
 ↓
Backend (Single Unified API — all Phase 1 + Phase 2 features)
 └─ LLM calls (premium routes only)
```

All existing backend capabilities from Phase 1 and Phase 2 are exposed through the web
app's UI. No new backend endpoints are required for Phase 3 — the web app consumes the
existing API contract.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Student Reads Chapters and Navigates the Course (Priority: P1)

A student visits the web app, sees the course overview listing all available chapters,
clicks into a chapter to read its content, and uses previous/next navigation to move
through the course. Free-tier students can access the first chapters; premium-gated
chapters display a clear upgrade prompt.

**Why this priority**: Content delivery and navigation are the foundational educational
interaction. Without readable chapter content the web app has no value.

**Independent Test**: A new student can open the web app, see a list of chapters, click
into one, read its full text, and navigate to the next chapter — all without signing in
to any external service.

**Acceptance Scenarios**:

1. **Given** a visitor opens the web app, **When** the home page loads, **Then** a list
   of all available course chapters is displayed with title, order, and free/premium badge.
2. **Given** a free-tier student, **When** they click a free chapter, **Then** the full
   chapter content is displayed with a readable layout including previous and next
   navigation links.
3. **Given** a free-tier student, **When** they click a premium-gated chapter, **Then**
   a clear upgrade prompt is displayed instead of chapter content, with a call-to-action
   to become a premium member.
4. **Given** a premium student, **When** they click any chapter, **Then** the full
   content is displayed with no gate.
5. **Given** any student on a chapter page, **When** they use the search bar, **Then**
   relevant chapter sections matching their query appear within 2 seconds.

---

### User Story 2 — Student Takes Quizzes and Tracks Progress (Priority: P2)

A student completes a chapter, takes its associated quiz through the web interface, sees
their score and which answers were correct, and views a personal progress dashboard
showing completed chapters, quiz scores, and their current learning streak.

**Why this priority**: The quiz-and-progress loop is the core retention and motivation
mechanism of the course. It closes the learning cycle started in User Story 1.

**Independent Test**: A student can navigate to a quiz, submit answers, see a score
result, and then visit their dashboard to see that chapter marked complete — all within
the web app.

**Acceptance Scenarios**:

1. **Given** a student who has finished reading a chapter, **When** they navigate to
   the chapter's quiz, **Then** all quiz questions are displayed with multiple-choice
   options in a clean interactive format.
2. **Given** a student who submits quiz answers, **When** the result page loads,
   **Then** their score (0–100) is shown, correct answers are highlighted, and incorrect
   answers show the right option.
3. **Given** a student who completes a quiz with score ≥ passing threshold, **When**
   they visit their progress dashboard, **Then** the chapter appears in their completed
   list with the quiz score recorded.
4. **Given** a returning student, **When** they visit the progress dashboard, **Then**
   they see: total chapters completed, current streak (consecutive days active),
   per-chapter completion status, and a visual progress bar showing overall course
   completion percentage.
5. **Given** a student who has not yet started, **When** they visit the dashboard,
   **Then** they see a welcoming onboarding state prompting them to begin Chapter 1.

---

### User Story 3 — Premium Student Uses AI-Powered Features (Priority: P3)

A premium student submits a free-form written answer to an assessment question and
receives detailed AI-generated feedback with a score. They also view a personalised
list of recommended next chapters generated from their learning history.

**Why this priority**: These premium features are the core value differentiator that
justifies the premium subscription. They must be accessible from the web UI to make
Phase 2 features visible to web app users.

**Independent Test**: A premium student can type a written answer into the assessment
input on a chapter page, submit it, and see a structured feedback card with a score,
correct elements, and an explanation — without leaving the web app.

**Acceptance Scenarios**:

1. **Given** a premium student on a chapter quiz page, **When** they see a free-form
   assessment question and type their answer, **Then** a submit button is available and
   disabled until at least one character is entered.
2. **Given** a premium student who submits a written answer, **When** the result loads
   (within 10 seconds), **Then** a feedback card shows: numeric score, a list of what
   they got right, a list of what was missing, and a 1–3 sentence explanation.
3. **Given** a premium student on their dashboard, **When** they click "Get
   Recommendations", **Then** 3–5 chapter recommendation cards appear, each with the
   chapter title and a one-sentence personalised rationale.
4. **Given** a free-tier student, **When** they encounter an AI assessment or
   recommendations feature, **Then** a premium upgrade prompt is shown and no AI call
   is triggered.
5. **Given** a premium student waiting for AI feedback, **When** the AI service is
   temporarily unavailable, **Then** a friendly error message is shown and they can
   retry without losing their written answer.

---

### User Story 4 — Admin Views Cost and Usage Dashboard (Priority: P4)

An admin user logs into the web app, navigates to an admin panel, and views a table of
hybrid AI feature usage across all users — showing per-user call counts, token totals,
and estimated USD costs for the current period.

**Why this priority**: Cost visibility is a Phase 2 judging criterion and necessary for
demonstrating the economic model of the Digital FTE. The web app must surface this data
in a readable UI.

**Independent Test**: An admin user can visit the admin section, see a table of users
who have used premium AI features, and read the estimated total cost for the current
month.

**Acceptance Scenarios**:

1. **Given** an admin user, **When** they navigate to the admin panel, **Then** a usage
   table shows each premium user's call count, total prompt tokens, total completion
   tokens, and estimated USD cost.
2. **Given** an admin user, **When** they click on a specific user's row, **Then** a
   detail view shows a per-call breakdown with feature type (assessment/learning path),
   timestamp, and cost per call.
3. **Given** a non-admin user, **When** they attempt to access the admin panel URL,
   **Then** they are redirected to their own dashboard with an access-denied message.

---

### Edge Cases

- What happens when a student's session expires mid-quiz? The quiz state MUST be
  preserved in the browser until they reload; on reload, incomplete quiz progress
  MUST prompt them to resume or restart.
- What happens when the backend is unreachable? The web app MUST display a clear
  "Service temporarily unavailable" message rather than a blank or broken page.
- What happens when a student completes all chapters? The dashboard MUST show a
  completion celebration state and suggest review of lowest-scored chapters.
- What happens on a slow connection? Core content (chapter text) MUST be readable
  within 5 seconds on a standard broadband connection; AI features may take up to
  10 seconds and MUST show a loading indicator.
- What happens if a student switches from free to premium mid-session? Their next
  page load MUST reflect their new premium status; no cached gate blocks premium content.

---

## Requirements *(mandatory)*

### Functional Requirements

**Content & Navigation**

- **FR-001**: The web app MUST display a chapter listing page showing all chapters with
  title, order number, and free/premium access badge.
- **FR-002**: The web app MUST render individual chapter content in a readable format
  with previous and next chapter navigation controls.
- **FR-003**: Free-tier chapters MUST be fully accessible; premium-gated chapters MUST
  display an upgrade prompt without revealing content.
- **FR-004**: The web app MUST include a search interface that queries the backend and
  displays matching sections within 2 seconds.

**Quiz & Progress**

- **FR-005**: The web app MUST present chapter quizzes as interactive multiple-choice
  forms and submit answers to the backend for grading.
- **FR-006**: After quiz submission, the web app MUST display the score, highlight
  correct and incorrect answers, and show the correct option for wrong answers.
- **FR-007**: The web app MUST display a personal progress dashboard showing: completed
  chapters list, per-chapter quiz scores, overall completion percentage, and current
  streak.

**Premium AI Features**

- **FR-008**: For premium users, the web app MUST provide a free-form text input on
  assessment questions and display structured AI feedback (score, correct elements,
  missing elements, explanation) after submission.
- **FR-009**: For premium users, the web app MUST display a personalised learning path
  panel showing 3–5 recommended chapters with rationale, fetched on demand.
- **FR-010**: For free-tier users encountering premium features, the web app MUST show
  a clear upgrade prompt; no AI call MUST be triggered before the gate is confirmed
  server-side.

**Admin & Cost Visibility**

- **FR-011**: The web app MUST provide an admin-only usage dashboard displaying per-user
  AI call counts, token totals, and estimated USD cost.
- **FR-012**: The admin dashboard MUST support per-user drill-down showing individual
  call history with feature type, timestamp, and cost.
- **FR-013**: Non-admin users MUST be redirected away from admin pages with an
  access-denied message.

**Cross-Cutting**

- **FR-014**: All pages MUST identify the current user via a persistent session
  (stored in browser); no username/password form is required — user identity is
  established by a user ID input on first visit or via URL parameter.
- **FR-015**: The web app MUST display a loading indicator for all operations that may
  take more than 1 second (AI calls, initial data fetches).
- **FR-016**: The web app MUST handle backend errors gracefully with user-friendly
  messages; no raw error objects or stack traces MUST be shown to users.

### Key Entities

- **Student**: A user with a tier (`free` or `premium`); identified by a persistent
  session user ID.
- **Chapter**: Course content unit with title, order, tier, and body text; displayed
  in the chapter reader.
- **Quiz**: A set of questions associated with a chapter; displayed as an interactive
  form.
- **ProgressRecord**: Tracks which chapters a student has completed and their quiz
  scores; displayed on the dashboard.
- **AssessmentFeedback**: AI-generated grading result for a free-form answer; displayed
  as a feedback card.
- **LearningPathRecommendation**: A ranked list of suggested next chapters from the AI;
  displayed as a recommendations panel.
- **UsageRecord**: Admin-visible record of AI feature calls with token counts and cost.
- **AdminUser**: A user with admin privileges; can access the usage dashboard.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A new student can go from landing on the web app to reading their first
  chapter within 30 seconds of arriving, with no account creation required.
- **SC-002**: A student can complete a full learning loop (read chapter → take quiz →
  view score → see progress update) in under 5 minutes.
- **SC-003**: Free-tier students are shown an upgrade prompt 100% of the time they
  attempt to access premium content or AI features; no premium content leaks.
- **SC-004**: Premium AI assessment feedback is displayed within 10 seconds of
  submission for 95% of requests under normal load.
- **SC-005**: The progress dashboard accurately reflects the student's real completion
  state; a chapter completed on the ChatGPT App (Phase 1/2) also appears as complete
  in the web app dashboard (shared backend data).
- **SC-006**: The admin cost dashboard shows up-to-date usage data and matches the
  figures in the `hybrid_usage` database table.
- **SC-007**: The web app remains functional and displays appropriate error messages
  when the backend is temporarily unreachable; no blank or broken pages are shown.
- **SC-008**: The web app is accessible and usable on standard desktop and tablet
  screen sizes (≥ 768 px wide).

---

## Assumptions

- User identity is established by a user ID stored in a browser session cookie; no
  email/password authentication is required for the hackathon scope.
- Admin identity is determined by a hardcoded admin user ID or a flag in the existing
  user record; a full role management UI is out of scope.
- All backend data (chapters, quizzes, progress, usage) is already populated from
  Phase 1 and Phase 2; no new content authoring workflow is needed.
- The web app shares the same backend database as the ChatGPT App frontend, so
  progress recorded in either interface is visible in both.
- Mobile (< 768 px) is a nice-to-have but not a Phase 3 requirement; responsive design
  is scoped to desktop and tablet.
- Real-time updates (e.g., live progress sync across tabs) are out of scope; a page
  refresh reflects the latest state.
- Payment processing for premium upgrades is out of scope; premium status is set
  manually via the backend (as in Phase 1 and 2).
