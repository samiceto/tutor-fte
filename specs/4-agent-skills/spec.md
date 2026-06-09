# Feature Specification: Agent Skills — Course Companion FTE

**Feature Branch**: `4-agent-skills`  
**Created**: 2026-05-15  
**Status**: Draft  
**Input**: User description: "Agent Skills teach the Course Companion FTE how to perform educational tasks consistently. Each skill is a SKILL.md file containing procedural knowledge."

---

## Overview

The Course Companion FTE agent must respond to student interactions in consistent, pedagogically sound ways. Without defined skills, the agent gives ad-hoc responses that vary in quality, depth, and teaching approach. This feature defines four runtime skills — concept-explainer, quiz-master, socratic-tutor, and progress-motivator — that teach the agent exactly how to handle common educational interactions.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Concept Explanation (Priority: P1)

A student encounters an unfamiliar concept in a chapter (e.g., "What is a Kubernetes Pod?") and asks the agent to explain it. The agent recognises the learning intent and delivers a structured explanation calibrated to the student's apparent level — starting simple, adding depth, and checking for understanding.

**Why this priority**: This is the most frequent student interaction. Without consistent concept explanations, the agent's primary tutoring value is unreliable.

**Independent Test**: Ask the agent "explain Kubernetes Pod" — verify it responds with a structured explanation (definition, analogy, example, comprehension check). Can be fully tested in isolation without any other skill.

**Acceptance Scenarios**:

1. **Given** a student sends "explain [concept]", **When** the agent processes the message, **Then** the agent delivers a clear definition, a real-world analogy, a concrete example, and ends with a comprehension check question.
2. **Given** a student sends "what is a container?", **When** the agent responds, **Then** the explanation is self-contained and does not assume prior knowledge.
3. **Given** a student sends "how does load balancing work?", **When** the agent responds, **Then** the explanation links the concept back to course material the student has already encountered.
4. **Given** an explanation is delivered, **When** the student says "I still don't understand", **Then** the agent re-explains using a different analogy or simpler terms without repeating the same explanation verbatim.

---

### User Story 2 — Quiz Session Guidance (Priority: P2)

A student wants to test their knowledge and asks the agent to quiz them on a topic or chapter. The agent conducts an encouraging, structured practice session — presenting questions one at a time, reacting to answers with positive reinforcement, and summarising performance at the end.

**Why this priority**: Active recall through quizzes is the primary learning mechanism in the course. Consistent quiz interactions reinforce retention and drive quiz completion metrics.

**Independent Test**: Ask the agent "quiz me on Chapter 2" — verify it presents a question, waits for the answer, reacts with encouragement or a correction, then presents the next question. Can be tested independently of other skills.

**Acceptance Scenarios**:

1. **Given** a student sends "quiz me on [topic]", **When** the agent processes the message, **Then** it presents a single, clearly worded question and waits for the student's answer before continuing.
2. **Given** a student submits a correct answer, **When** the agent responds, **Then** it confirms correctness with positive reinforcement and brief explanation of why it is correct.
3. **Given** a student submits an incorrect answer, **When** the agent responds, **Then** it acknowledges the attempt without discouragement, reveals the correct answer, and explains why it is correct.
4. **Given** a quiz session ends (questions exhausted or student says "stop"), **When** the agent summarises, **Then** it provides a score, highlights strong areas, and suggests which topics to review.
5. **Given** a student says "test me", **When** the agent responds, **Then** it confirms the topic/chapter scope before starting.

---

### User Story 3 — Socratic Tutoring (Priority: P3)

A student is stuck on a concept or problem and asks for help in an open-ended way ("I'm stuck", "help me think through this"). Rather than giving the answer, the agent uses the Socratic method — asking guiding questions that lead the student to discover the answer themselves.

**Why this priority**: Socratic guidance builds deeper understanding than direct answers. It is the distinguishing premium tutoring behaviour that differentiates the agent from a simple Q&A chatbot.

**Independent Test**: Tell the agent "I'm stuck on why containers are isolated from each other" — verify it responds with a guiding question rather than a direct explanation. Can be tested independently.

**Acceptance Scenarios**:

1. **Given** a student sends "I'm stuck on [concept]", **When** the agent processes the message, **Then** it asks a guiding question that narrows the problem space without revealing the answer.
2. **Given** the student answers a guiding question correctly, **When** the agent continues, **Then** it builds on that answer with a follow-up question moving closer to the solution.
3. **Given** the student is unable to answer after two guiding questions, **When** the agent responds, **Then** it provides a hint (not the full answer) and tries a different question angle.
4. **Given** the student reaches the correct conclusion through the Socratic dialogue, **When** the agent responds, **Then** it affirms the discovery and asks the student to articulate the concept in their own words.
5. **Given** a student sends "just tell me the answer", **When** the agent responds, **Then** it offers one final guiding question and explains the value of working it out, before optionally giving a hint.

---

### User Story 4 — Progress Motivation (Priority: P4)

A student asks about their progress ("how am I doing?", "what's my streak?") and the agent responds with an encouraging, personalised summary of their achievements — chapters read, quizzes completed, score trends, and a motivational nudge for what to do next.

**Why this priority**: Sustained engagement is critical for course completion. Progress visibility and encouragement reduce dropout. Lower priority because progress data is accessed via existing backend routes.

**Independent Test**: Ask the agent "how am I doing?" — verify it responds with specific progress data (chapters, quizzes, streak) and an actionable motivational message. Can be tested independently.

**Acceptance Scenarios**:

1. **Given** a student sends "how am I doing?", **When** the agent processes the message, **Then** it retrieves current progress data and presents chapters completed, quiz scores, and active streak in a readable summary.
2. **Given** a student has completed a quiz, **When** they ask "what's my streak?", **Then** the agent reports the exact streak value and celebrates any milestone (3-day, 7-day, etc.).
3. **Given** a student has not studied in 2+ days, **When** they ask about progress, **Then** the agent acknowledges the gap without guilt and frames the next action as an easy win.
4. **Given** a student is on a streak, **When** they check progress, **Then** the agent explicitly names the streak and includes encouragement to maintain it.
5. **Given** a student has declining quiz scores, **When** they ask how they are doing, **Then** the agent acknowledges the challenge, identifies the topic area, and suggests a specific chapter to review.

---

### Edge Cases

- What happens when the student's message matches multiple skill triggers (e.g., "explain and quiz me on containers")? → Agent defaults to the higher-priority skill (concept-explainer P1) and offers to quiz afterwards.
- What happens when a student triggers a skill before any chapter has been read? → Agent notes the lack of progress context and responds with a welcome/orientation message.
- What happens when a concept the student asks about is not covered in the course content? → Agent acknowledges the out-of-scope topic and redirects to the most relevant in-course chapter.
- What happens when the agent cannot retrieve progress data (backend unavailable)? → Agent acknowledges the temporary unavailability and provides encouragement without specific metrics.
- What happens when the Socratic tutor loop runs too long (>5 exchanges)? → Agent offers to explain directly or suggests a course chapter rather than continuing to circle.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The agent MUST apply the concept-explainer skill whenever a student message contains "explain", "what is", or "how does" (case-insensitive).
- **FR-002**: The concept-explainer MUST structure every explanation as: definition → analogy → example → comprehension check.
- **FR-003**: The concept-explainer MUST adapt explanation depth based on context (introductory question → simple; follow-up → deeper).
- **FR-004**: The agent MUST apply the quiz-master skill whenever a student message contains "quiz", "test me", or "practice" (case-insensitive).
- **FR-005**: The quiz-master MUST present questions one at a time and wait for the student's answer before proceeding.
- **FR-006**: The quiz-master MUST respond to every student answer with acknowledgement (correct/incorrect) and a brief explanation.
- **FR-007**: The quiz-master MUST provide a session summary when the quiz ends (score, strong areas, review suggestions).
- **FR-008**: The agent MUST apply the socratic-tutor skill whenever a student message contains "help me think", "I'm stuck", or similar expressions of confusion.
- **FR-009**: The socratic-tutor MUST respond with a guiding question rather than a direct answer on the first exchange.
- **FR-010**: The socratic-tutor MUST escalate to a hint (not a full answer) if the student cannot answer after two guiding questions.
- **FR-011**: The agent MUST apply the progress-motivator skill whenever a student message contains "my progress", "streak", or "how am I doing" (case-insensitive).
- **FR-012**: The progress-motivator MUST retrieve and surface specific progress metrics (chapters read, quiz scores, streak) in its response.
- **FR-013**: The progress-motivator MUST frame all progress updates positively and include a specific next-action suggestion.
- **FR-014**: When multiple skill triggers are present in one message, the agent MUST apply the highest-priority skill and acknowledge the secondary intent.
- **FR-015**: All four skills MUST remain consistent across sessions — a student receiving a concept explanation today and tomorrow should experience the same structured approach.
- **FR-016**: Each skill MUST be self-contained procedural knowledge that operates without dependency on the other three skills.

### Key Entities

- **Skill**: A named set of procedural instructions that defines how the agent handles a category of student interaction. Attributes: name, purpose, trigger keywords, workflow steps, response templates, constraints.
- **Student Message**: The input from a student that triggers skill selection based on keyword matching and intent recognition.
- **Skill Trigger**: One or more keywords or phrases that signal which skill should be applied for a given student message.
- **Skill Response**: The agent's output when a skill is active — structured according to that skill's workflow and templates.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of student messages containing defined trigger keywords result in the corresponding skill being applied (zero missed triggers in manual testing of 10 test messages per skill).
- **SC-002**: Concept explanations follow the 4-step structure (definition → analogy → example → comprehension check) in 100% of triggered interactions.
- **SC-003**: Quiz sessions present questions one at a time and provide answer acknowledgement in 100% of triggered interactions.
- **SC-004**: Socratic tutor responds with a guiding question (not a direct answer) on the first exchange in 100% of "I'm stuck" interactions.
- **SC-005**: Progress-motivator responses include at least one specific metric (chapters, score, or streak) in 100% of triggered interactions.
- **SC-006**: All 4 skills are independently testable — each skill produces correct behaviour when tested in isolation without the other three being active.
- **SC-007**: Skill behaviour is consistent across consecutive sessions — same trigger input produces structurally equivalent (not identical) responses on repeat invocations.

---

## Scope

### In Scope

- Four skill definitions: concept-explainer, quiz-master, socratic-tutor, progress-motivator
- Trigger keyword sets for each skill
- Structured workflow for each skill (step-by-step procedure)
- Response templates for each skill
- Edge case handling within each skill (no-context, out-of-scope topics, skill overlap)
- Integration into the Course Companion FTE agent's instruction set

### Out of Scope

- New backend API endpoints (skills operate on existing data, no new routes)
- Skill performance analytics or A/B testing of skill variants
- Dynamic skill loading or runtime skill switching
- Skills for topics outside Cloud-Native Python (e.g., general CS, math)
- Student-facing skill selection UI (skills are selected automatically)

---

## Dependencies

- **Phase 1 backend**: Chapters, quizzes, and progress endpoints must be operational for skills to retrieve relevant data.
- **Phase 2 backend**: Premium assessment and learning path endpoints needed for full progress-motivator and concept-explainer depth (optional enhancement, not blocking).
- **Existing agent architecture**: The Course Companion FTE agent must be able to incorporate multi-section procedural instructions.

---

## Assumptions

- The agent applies exactly one skill per student message (highest-priority match wins on overlap).
- Trigger keywords are checked case-insensitively against the full student message.
- Skills are authored in plain text (Markdown) and loaded at agent startup — no runtime file I/O during a conversation.
- The agent model is capable of following multi-step procedural instructions embedded in its system prompt.
- All four skills are delivered together in a single feature increment (no partial rollout).
