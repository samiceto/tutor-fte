# Feature Specification: Phase 2 Hybrid Intelligence (Paid Premium)

**Feature Branch**: `2-phase2-hybrid-intelligence`
**Created**: 2026-05-15
**Status**: Draft
**Input**: User description: "create specs for step 2 from constitution dont incluse anything from step 1"

---

## Overview

Phase 2 adds two premium, LLM-powered features to the Course Companion FTE:

| # | Feature | Endpoint Prefix |
|---|---------|----------------|
| B | **LLM-Graded Assessments** | `/premium/assessments/*` |
| A | **Adaptive Learning Path** | `/premium/learning-path/*` |

Both features are strictly user-initiated, premium-gated, cost-tracked, and isolated from
all Phase 1 deterministic routes.

### Why LLM Is Necessary

**LLM-Graded Assessments (Feature B)**
Rule-based grading can only evaluate multiple-choice or exact-match answers. Open-ended
written responses require understanding of intent, partial credit, conceptual accuracy, and
prose reasoning — capabilities that cannot be expressed as deterministic rules or keyword
matching. BM25 and pattern matching produce brittle, context-free results that fail to
distinguish a conceptually correct answer phrased differently from a wrong one.

**Adaptive Learning Path (Feature A)**
A student's optimal next chapter depends on their error patterns, time-on-task, quiz
performance across multiple chapters, and the semantic relationships between concepts — a
multi-variable reasoning task over sparse, evolving data. BM25/heuristic approaches (e.g.,
"if quiz < 60%, repeat chapter") apply fixed thresholds that ignore the combination of
signals needed for personalised guidance. Reasoning over a user's holistic learning history
to generate a contextually justified recommendation requires generative intelligence.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Submit Free-Form Answer for LLM Grading (Priority: P1)

A premium student completes a chapter and is presented with a written-response question.
They type their answer in natural language and submit it. Within a few seconds they receive
structured feedback: a score, what they got right, what was missing or incorrect, and a
concise explanation that deepens their understanding.

**Why this priority**: Written assessment is the highest-value educational interaction.
Immediate, detailed feedback on free-form answers is the primary differentiator between
a premium experience and the Phase 1 multiple-choice baseline.

**Independent Test**: Can be tested end-to-end by submitting a sample free-form answer
to `/premium/assessments/{quiz_id}/grade` and verifying that a structured score + feedback
object is returned without any Phase 1 routes being touched.

**Acceptance Scenarios**:

1. **Given** a premium user and a graded quiz question, **When** the user submits a
   correct free-form answer, **Then** the response contains a score ≥ 80%, positive
   feedback, and a brief reinforcement explanation.
2. **Given** a premium user, **When** the user submits a partially correct answer,
   **Then** the response contains a score between 40–79%, identifies the correct elements,
   and describes what was missing or inaccurate.
3. **Given** a premium user, **When** the user submits a completely incorrect answer,
   **Then** the response contains a score < 40% and a clear explanation of the correct concept.
4. **Given** a free-tier (non-premium) user, **When** they call the grading endpoint,
   **Then** the system returns a 403 Forbidden response with an upgrade prompt message
   before any LLM call is made.
5. **Given** any user, **When** the submission is empty or exceeds 2000 characters,
   **Then** the system returns a 422 Validation Error with a descriptive message.

---

### User Story 2 — Request Personalised Learning Path (Priority: P2)

A premium student asks the system to recommend their next chapters based on their learning
history. The system analyses their completed chapters, quiz scores, and error patterns,
then returns an ordered list of recommended chapters with a short justification for each
recommendation.

**Why this priority**: Personalisation is the second core premium differentiator. It
converts a static course into an adaptive tutor that responds to each student's unique
progress profile.

**Independent Test**: Can be tested by seeding known progress data for a test user and
calling `/premium/learning-path/{user_id}/recommend`, then verifying that the returned
recommendations reference chapters not yet completed and align with the user's weaker
topic areas.

**Acceptance Scenarios**:

1. **Given** a premium user who has completed 3 chapters with mixed quiz scores,
   **When** they request their learning path, **Then** the response includes 3–5 chapter
   recommendations ordered by relevance, each with a one-sentence rationale.
2. **Given** a premium user who has completed all available chapters, **When** they
   request their learning path, **Then** the response acknowledges full completion and
   suggests review chapters for their lowest-scored topics.
3. **Given** a premium user with no prior activity, **When** they request their learning
   path, **Then** the system returns the default onboarding sequence with an explanation
   that personalisation improves as they complete more chapters.
4. **Given** a free-tier user, **When** they call the learning path endpoint, **Then**
   the system returns a 403 Forbidden response with an upgrade prompt before any LLM call.

---

### User Story 3 — Premium Usage Cost Visibility (Priority: P3)

A user (self) or an admin can query how many LLM-powered interactions a premium user has
consumed and the associated estimated cost. This data supports billing transparency and
hackathon cost analysis.

**Why this priority**: Cost tracking is a Phase 2 judging criterion and a prerequisite for
demonstrating the system's economic viability. Without it, the "Estimated cost per user"
requirement cannot be met.

**Independent Test**: Can be tested by performing several hybrid interactions and then
calling `/premium/usage/{user_id}` to verify that each call appears in the log with
token counts and estimated USD cost.

**Acceptance Scenarios**:

1. **Given** a premium user who has made 5 grading and 2 learning-path calls, **When**
   their usage is queried, **Then** the response lists all 7 interactions with feature
   type, timestamp, token counts, and estimated cost per call.
2. **Given** a non-admin user querying another user's usage, **When** the request is
   made, **Then** the system returns a 403 Forbidden response.
3. **Given** an admin user, **When** they query any user's usage, **Then** the full
   history is returned.

---

### Edge Cases

- What happens when the LLM API is unavailable or returns an error? System MUST return
  a 503 Service Unavailable with a user-friendly message; no LLM cost is recorded.
- What happens if a premium subscription lapses mid-session? The gate check on each
  request MUST enforce current subscription status; the user is returned a 403 on next call.
- What happens when a student submits a valid answer for a quiz question that does not
  exist? System MUST return a 404 Not Found without triggering any LLM call.
- What happens if the LLM returns a malformed response? The backend MUST reject it,
  return a 503, and log the raw response for debugging; no partial result is surfaced.
- What happens when a user submits the same answer twice? Each submission MUST be
  independently graded and cost-tracked; deduplication is not applied.

---

## Requirements *(mandatory)*

### Functional Requirements

**LLM-Graded Assessments**

- **FR-001**: System MUST expose a `POST /premium/assessments/{quiz_id}/grade` endpoint
  that accepts a free-form text answer and returns a structured grading result.
- **FR-002**: Grading result MUST include: numeric score (0–100), a list of correct
  elements identified, a list of missing or incorrect elements, and a 1–3 sentence
  explanation.
- **FR-003**: System MUST verify premium status before executing any LLM call; non-premium
  requests MUST receive a 403 Forbidden with an upgrade message.
- **FR-004**: Answer submissions MUST be validated: non-empty, maximum 2000 characters.
- **FR-005**: System MUST accept a rubric (derived from the quiz's stored answer key)
  as context when calling the LLM grader so feedback is grounded in course content.
- **FR-006**: Grading endpoint MUST record a `hybrid_usage` entry for every successful
  LLM call with prompt tokens, completion tokens, and estimated USD cost.

**Adaptive Learning Path**

- **FR-007**: System MUST expose a `GET /premium/learning-path/{user_id}/recommend`
  endpoint that returns an ordered list of 3–5 chapter recommendations.
- **FR-008**: Each recommendation MUST include: chapter ID, chapter title, and a
  one-sentence justification derived from the user's progress data.
- **FR-009**: System MUST read the user's completed chapters, quiz scores, and quiz
  attempt history before constructing the LLM prompt.
- **FR-010**: System MUST verify premium status before executing any LLM call; non-premium
  requests MUST receive a 403 Forbidden.
- **FR-011**: Learning-path endpoint MUST record a `hybrid_usage` entry for every
  successful LLM call.

**Premium Gate & Cost Tracking**

- **FR-012**: System MUST expose a `GET /premium/usage/{user_id}` endpoint returning
  all `hybrid_usage` records for a given user.
- **FR-013**: Usage data MUST include: feature name, timestamp, prompt tokens,
  completion tokens, and estimated cost in USD.
- **FR-014**: Usage endpoint MUST be accessible only by the requesting user (self) or
  an admin user; all others receive a 403.
- **FR-015**: All hybrid routes MUST be registered under a separate FastAPI router
  and MUST NOT modify any Phase 1 router files.

### Key Entities

- **PremiumUser**: A user whose access-level field is `premium`; unlocks all
  `/premium/*` endpoints.
- **AssessmentSubmission**: A student's free-form written answer to a quiz question;
  attributes: `user_id`, `quiz_id`, `question_id`, `answer_text`, `submitted_at`.
- **GradingResult**: LLM-generated evaluation; attributes: `score` (0–100),
  `correct_elements` (list), `missing_elements` (list), `explanation` (text).
- **LearningPathRecommendation**: A ranked list of chapter suggestions; each item:
  `chapter_id`, `chapter_title`, `rationale` (text).
- **HybridUsage**: Cost audit record; attributes: `user_id`, `feature`
  (`assessments` | `learning_path`), `prompt_tokens`, `completion_tokens`,
  `estimated_cost_usd`, `created_at`.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A premium student receives grading feedback within 10 seconds of
  submitting a free-form answer under normal load conditions.
- **SC-002**: Free-tier users are blocked from all `/premium/*` endpoints 100% of the
  time; zero LLM tokens are consumed for rejected requests.
- **SC-003**: Every successful LLM call appears in the usage log within the same
  request-response cycle; no calls are untracked.
- **SC-004**: The adaptive learning path returns recommendations that reference only
  chapters not yet completed by the user in at least 80% of test cases with partial
  progress data.
- **SC-005**: Estimated cost per premium user per month (10 grading + 5 path requests)
  does not exceed $0.10 USD, demonstrating economic viability at scale.
- **SC-006**: The system handles LLM API unavailability gracefully; users see an
  informative error message and no cost is logged for failed calls.
- **SC-007**: All Phase 2 hybrid endpoints have integration tests that mock the LLM
  API; zero real LLM tokens are consumed during CI test runs.

---

## Assumptions

- Premium status is determined by the existing `X-User-ID` + access control system
  from Phase 1; no new authentication mechanism is introduced.
- The LLM provider is OpenAI (GPT-4o or equivalent); token pricing used for cost
  estimates is based on current OpenAI list prices.
- Quiz question answer keys (already stored in R2 from Phase 1) serve as the grading
  rubric source; no new rubric authoring workflow is required.
- Phase 1 progress data (completed chapters, quiz scores) is already persisted in
  the SQLite database and is available to hybrid endpoints without schema changes.
- Cost estimate formula: `(prompt_tokens / 1000) * input_price + (completion_tokens / 1000) * output_price`.
- Admin role is identified by a hardcoded admin user ID or an `is_admin` flag in the
  existing user/access table; full role-based access control is out of scope.
