---
id: "009"
title: Agent Skills Spec
stage: spec
date: 2026-05-15
surface: agent
model: claude-sonnet-4-6
feature: 4-agent-skills
branch: 4-agent-skills
user: Sami Ullah
command: /sp.specify
labels: ["spec","agent-skills","openai-agents","skills","tutoring","concept-explainer","quiz-master","socratic-tutor","progress-motivator"]
links:
  spec: specs/4-agent-skills/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/4-agent-skills/spec.md
  - specs/4-agent-skills/checklists/requirements.md
tests:
  - N/A
---

## Prompt

Agent Skills Design
Agent Skills teach the Course Companion FTE how to perform educational tasks consistently. Each skill is a SKILL.md file containing procedural knowledge.
8.1 Required Runtime Skills
Skill Name
Purpose
Trigger Keywords
concept-explainer
Explain concepts at various complexity levels
"explain", "what is", "how does"
quiz-master
Guide students through quizzes with encouragement
"quiz", "test me", "practice"
socratic-tutor
Guide learning through questions, not answers
"help me think", "I'm stuck"
progress-motivator
Celebrate achievements, maintain motivation
"my progress", "streak", "how am I doing"

8.2 Skill Structure Template
Each skill SKILL.md file should contain:
Metadata: Name, description, trigger keywords
Purpose: What this skill accomplishes
Workflow: Step-by-step procedure
Response Templates: Example outputs
Key Principles: Guidelines and constraints
 create specs for skills

## Response snapshot

Created `specs/4-agent-skills/spec.md` covering all 4 runtime skills as 4 prioritised user stories:

- US1 (P1): Concept Explainer — triggers on "explain"/"what is"/"how does"; 4-step structure
  (definition → analogy → example → comprehension check); adapts depth to context.
- US2 (P2): Quiz Master — triggers on "quiz"/"test me"/"practice"; one question at a time;
  positive acknowledgement per answer; session summary at end.
- US3 (P3): Socratic Tutor — triggers on "I'm stuck"/"help me think"; guiding questions only
  on first exchange; escalates to hints after 2 failed attempts.
- US4 (P4): Progress Motivator — triggers on "my progress"/"streak"/"how am I doing";
  surfaces specific metrics (chapters, scores, streak); positive framing + next action.

16 functional requirements (FR-001–FR-016), 7 success criteria (SC-001–SC-007), full edge case
coverage (multi-trigger overlap, no-context student, out-of-scope topic, backend unavailability),
explicit scope boundary (no new backend endpoints), dependency section referencing Phase 1 + 2 backend.
Checklist: all 14 items pass.

## Outcome

- ✅ Impact: 4-skill spec complete; immediately executable via /sp.tasks.
- 🧪 Tests: Manual trigger testing defined per skill (10 messages per skill per SC-001)
- 📁 Files: specs/4-agent-skills/spec.md, specs/4-agent-skills/checklists/requirements.md
- 🔁 Next prompts: /sp.tasks — generate ~10 tasks (4 × SKILL.md + wire into tutor_agent.py + test each trigger)
- 🧠 Reflection: Plan step intentionally skipped — architecture is settled (SKILL.md files
  concatenated into OpenAI agent's instructions string). No constitution update needed as
  skills are an implementation detail, not a new governance principle.

## Evaluation notes (flywheel)

- Failure modes observed: PowerShell scripts unavailable (WSL2); branch and dirs created agent-natively.
- Graders run and results (PASS/FAIL): Checklist validation — all 14 items PASS. No NEEDS CLARIFICATION markers.
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): /sp.tasks 4-agent-skills
