---
id: "010"
title: Agent Skills Tasks
stage: tasks
date: 2026-05-15
surface: agent
model: claude-sonnet-4-6
feature: 4-agent-skills
branch: 4-agent-skills
user: Sami Ullah
command: /sp.tasks
labels: ["tasks","agent-skills","openai-agents","skill","concept-explainer","quiz-master","socratic-tutor","progress-motivator"]
links:
  spec: specs/4-agent-skills/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/4-agent-skills/tasks.md
tests:
  - N/A
---

## Prompt

for 4-agent-skills

## Response snapshot

Created `specs/4-agent-skills/tasks.md` with 12 tasks across 7 phases:

- Phase 1 (Setup, T001): Create `agent/skills/` directory
- Phase 2 (Foundational, T002): Update `agent/tutor_agent.py` to load SKILL.md files and append
  them under a `## Runtime Skills` heading in the agent instructions
- Phase 3 (US1 P1, T003): Write `agent/skills/concept-explainer.md` — 4-step workflow
  (definition → analogy → example → comprehension check), 3 templates, key principles
- Phase 4 (US2 P2, T004): Write `agent/skills/quiz-master.md` — 5-step workflow
  (confirm scope → question → wait → acknowledge → summary), 3 templates, key principles
- Phase 5 (US3 P3, T005): Write `agent/skills/socratic-tutor.md` — 6-step workflow
  (acknowledge → guide → build → hint after 2 fails → affirm discovery → escalate after 5), 3 templates
- Phase 6 (US4 P4, T006): Write `agent/skills/progress-motivator.md` — 4-step workflow
  (fetch progress → identify achievements → positive summary + metric → next action), 3 templates
- Phase 7 (Polish, T007–T012): 4 manual smoke tests (overlap, no-context, out-of-scope, escalation),
  zero-LLM audit, instruction size check

T003–T006 are fully parallel (independent files). Total: 12 tasks.

## Outcome

- ✅ Impact: 12 tasks generated; immediately executable. MVP = T001+T002+T003 (concept-explainer).
- 🧪 Tests: Manual smoke tests T007–T010 (no automated tests per spec)
- 📁 Files: specs/4-agent-skills/tasks.md
- 🔁 Next prompts: /sp.implement — begin at T001
- 🧠 Reflection: Key structure decision — `agent/system_prompt.md` is NOT touched; skills are
  concatenated at runtime via loader in `tutor_agent.py`. This keeps the base prompt stable and
  skills independently auditable. All 4 skill tasks are parallel after T002.

## Evaluation notes (flywheel)

- Failure modes observed: PowerShell scripts unavailable (WSL2); used agent/tutor_agent.py
  inspection to determine exact wiring pattern (system_prompt.md + Agent(instructions=...)).
- Graders run and results (PASS/FAIL): Format check — all 12 tasks follow
  [checkbox][TaskID][P?][Story?][description+filepath] format. PASS.
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): /sp.implement starting at T001
