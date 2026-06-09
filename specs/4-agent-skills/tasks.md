# Tasks: Agent Skills — Course Companion FTE

**Input**: Design documents from `/specs/4-agent-skills/`
**Prerequisites**: spec.md (4 user stories P1–P4); plan.md skipped — architecture settled
**Tests**: Manual smoke tests only (no automated tests requested in spec)
**Organization**: Tasks grouped by user story; all 4 SKILL.md tasks are parallel after wiring is complete

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1–US4)
- No story label = Setup / Foundational / Polish

---

## Phase 1: Setup

**Purpose**: Create the `agent/skills/` directory so skill files have a home.

- [X] T001 Create `agent/skills/` directory (add `.gitkeep` so it is tracked in git)

---

## Phase 2: Foundational (Blocking Prerequisite)

**Purpose**: Wire skill loading into the agent before any individual skill can be tested end-to-end.

**⚠️ CRITICAL**: All four user story phases depend on this task. No skill will appear in the agent's instructions until T002 is complete.

- [X] T002 Update `agent/tutor_agent.py`: add a `_load_skills()` helper that reads every `*.md` file in `agent/skills/`, joins them with `\n\n`, and appends the block to `_SYSTEM_PROMPT` under a `## Runtime Skills` heading before the `Agent(instructions=...)` call

**Checkpoint**: Skills directory exists and wiring is in place — individual skill files can now be authored and tested in parallel.

---

## Phase 3: User Story 1 — Concept Explainer (Priority: P1) 🎯 MVP

**Goal**: Agent explains concepts using a consistent 4-step structure (definition → analogy → example → comprehension check) whenever trigger keywords ("explain", "what is", "how does") are detected.

**Independent Test**: Start the agent and send `"explain Kubernetes Pod"` — verify the response contains a definition, an analogy, a concrete example, and ends with a comprehension-check question.

- [X] T003 [P] [US1] Write `agent/skills/concept-explainer.md` with: Metadata (name: concept-explainer, triggers: "explain"/"what is"/"how does"), Purpose, 4-step Workflow (1-detect trigger → 2-assess student context → 3-deliver definition+analogy+example → 4-end with comprehension-check question), 3 Response Templates (introductory, follow-up, re-explanation after "still don't understand"), Key Principles (adapt depth to context; never skip comprehension check; link to course chapters; re-explain with different analogy on confusion)

**Checkpoint**: Start agent → send "explain Kubernetes Pod" → response has 4-step structure and ends with a question.

---

## Phase 4: User Story 2 — Quiz Master (Priority: P2)

**Goal**: Agent conducts encouraging quiz sessions one question at a time, acknowledges every answer, and delivers a session summary.

**Independent Test**: Start the agent and send `"quiz me on Chapter 1"` — verify it confirms scope, presents one question, waits for answer, acknowledges (correct or incorrect with explanation), then presents the next question.

- [X] T004 [P] [US2] Write `agent/skills/quiz-master.md` with: Metadata (name: quiz-master, triggers: "quiz"/"test me"/"practice"), Purpose, 5-step Workflow (1-confirm topic/chapter scope → 2-present single question → 3-wait for student answer → 4-acknowledge with positive reinforcement or kind correction + explanation → 5-repeat until done then deliver session summary with score, strong areas, review suggestions), 3 Response Templates (correct answer, incorrect answer, session summary), Key Principles (never give the answer before student attempts; one question at a time only; always positive framing; session summary must include specific review suggestion)

**Checkpoint**: Start agent → send "quiz me on Chapter 1" → agent confirms scope, presents one question at a time, acknowledges each answer, delivers summary at end.

---

## Phase 5: User Story 3 — Socratic Tutor (Priority: P3)

**Goal**: Agent guides stuck students through Socratic questioning rather than giving direct answers; escalates to hints after 2 failed attempts; exits the loop after 5 exchanges.

**Independent Test**: Start the agent and send `"I'm stuck on why containers are isolated from each other"` — verify the first response is a guiding question, not a direct explanation.

- [X] T005 [P] [US3] Write `agent/skills/socratic-tutor.md` with: Metadata (name: socratic-tutor, triggers: "I'm stuck"/"help me think"/"help me understand"), Purpose, 6-step Workflow (1-acknowledge student difficulty → 2-ask guiding question that narrows problem space → 3-if student answers correctly: build on it with follow-up question → 4-if student fails after 2 attempts: provide hint, not answer → 5-if student reaches conclusion: affirm and ask them to articulate in own words → 6-if 5+ exchanges without resolution: offer to explain directly or point to chapter), 3 Response Templates (initial guiding question, hint after 2 failures, discovery affirmation), Key Principles (NEVER give direct answer on first exchange; hint not answer after 2 failures; max 5 Socratic exchanges before escalating; if student says "just tell me" offer one final question then hint)

**Checkpoint**: Start agent → send "I'm stuck on why containers are isolated" → first response is a question, not an explanation.

---

## Phase 6: User Story 4 — Progress Motivator (Priority: P4)

**Goal**: Agent fetches and presents specific progress metrics (chapters, quiz scores, streak) with positive framing and a concrete next-action suggestion.

**Independent Test**: Start the agent and send `"how am I doing?"` — verify the response includes at least one specific metric (chapters completed, score, or streak value) and ends with a next-action suggestion.

- [X] T006 [P] [US4] Write `agent/skills/progress-motivator.md` with: Metadata (name: progress-motivator, triggers: "my progress"/"streak"/"how am I doing"/"how have I done"), Purpose, 4-step Workflow (1-call `get_progress` tool to fetch current data → 2-identify achievements: streak milestones 3/7/14-day, chapters completed, quiz score improvements → 3-compose encouraging summary naming at least one specific metric → 4-end with one concrete next-action suggestion), 3 Response Templates (active streak celebration, re-engagement after gap, declining-score recovery), Key Principles (always fetch live data before responding; always positive framing — no guilt for gaps; always include at least one specific metric; always end with a specific next step; if backend unavailable: acknowledge and encourage without metrics)

**Checkpoint**: Start agent → send "how am I doing?" → response names a specific metric and ends with a next step.

---

## Phase 7: Polish & Smoke Tests

**Purpose**: Cross-cutting validation, edge case verification, and zero-LLM audit.

- [X] T007 Manual smoke test — trigger overlap: start agent, send `"explain and quiz me on containers"` — verify agent applies concept-explainer (P1 wins) and offers quiz afterwards in `agent/main.py` session
- [X] T008 Manual smoke test — no-context student: start a fresh session with no prior progress, send `"how am I doing?"` — verify agent acknowledges empty progress and gives a welcome/orientation message rather than erroring
- [X] T009 Manual smoke test — out-of-scope topic: send `"explain machine learning"` to agent — verify agent acknowledges it is out of course scope and redirects to the most relevant in-course chapter
- [X] T010 Manual smoke test — socratic escalation: in Socratic mode, send 2 incorrect answers to the guiding question — verify agent provides a hint (not a full explanation) on the third exchange
- [X] T011 Zero-LLM audit: run `grep -r "openai\|anthropic" agent/skills/` — must return nothing (skills are plain Markdown; no SDK imports)
- [X] T012 Instruction size check: add a startup `print(f"[skills] {len(_SYSTEM_PROMPT)} chars loaded")` in `agent/tutor_agent.py` and confirm no truncation warnings appear when agent starts

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on T001 (directory exists) — BLOCKS all user story smoke tests
- **User Stories (Phases 3–6)**: All depend on T002 only; all 4 SKILL.md files can be authored in parallel
- **Polish (Phase 7)**: Depends on all 4 skill files present (T003–T006) and wiring complete (T002)

### User Story Dependencies

- **US1 (P1)**: Can start after T002 — no dependency on US2, US3, US4
- **US2 (P2)**: Can start after T002 — no dependency on other stories
- **US3 (P3)**: Can start after T002 — no dependency on other stories
- **US4 (P4)**: Can start after T002 — no dependency on other stories (uses existing `get_progress` tool)

### Parallel Opportunities

After T001 and T002 are complete, T003, T004, T005, and T006 can all be authored simultaneously (four separate files, zero cross-dependencies).

---

## Parallel Example: All 4 Skills after T002

```bash
# Launch all four skill authoring tasks together (completely independent):
Task: "Write agent/skills/concept-explainer.md"   # T003
Task: "Write agent/skills/quiz-master.md"          # T004
Task: "Write agent/skills/socratic-tutor.md"       # T005
Task: "Write agent/skills/progress-motivator.md"   # T006
```

---

## Implementation Strategy

### MVP First (US1 Only)

1. Complete T001 (create directory)
2. Complete T002 (wire loader in tutor_agent.py)
3. Complete T003 (concept-explainer.md)
4. **STOP and VALIDATE**: start agent → "explain Kubernetes Pod" → 4-step response → ✅
5. Demo-ready: agent explains concepts consistently

### Incremental Delivery

1. T001 + T002 → Foundation (wiring in place)
2. T003 → Concept Explainer → test independently → demo
3. T004 → Quiz Master → test independently → demo
4. T005 → Socratic Tutor → test independently → demo
5. T006 → Progress Motivator → test independently → demo
6. T007–T012 → Polish (overlap, edge cases, audit)

### Full Parallel (if available)

1. Complete T001 + T002 together (fast, 2 tasks)
2. Author T003, T004, T005, T006 in parallel (4 independent Markdown files)
3. Run T007–T012 smoke tests sequentially

---

## Notes

- All 4 SKILL.md files are plain Markdown — no code, no imports, no dependencies
- `agent/skills/` is a NEW directory; `agent/tutor_agent.py` needs a small additive change only
- `agent/system_prompt.md` is NOT modified — skills are appended at runtime, not edited into the base prompt
- Skills load at agent startup and are static for the session (no hot-reload needed)
- Each skill file should stand alone — a reader of one file needs no context from the other three
