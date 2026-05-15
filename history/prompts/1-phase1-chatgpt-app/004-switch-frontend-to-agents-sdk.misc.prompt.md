---
id: "004"
title: "Switch Frontend to OpenAI Agents SDK"
stage: misc
date: 2026-05-14
surface: agent
model: claude-sonnet-4-6
feature: 1-phase1-chatgpt-app
branch: 1-phase1-chatgpt-app
user: Sami Ullah
command: manual update
labels: ["agents-sdk", "frontend", "refactor", "phase1", "openai-agents"]
links:
  spec: specs/1-phase1-chatgpt-app/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/1-phase1-chatgpt-app/research.md
  - specs/1-phase1-chatgpt-app/plan.md
  - specs/1-phase1-chatgpt-app/tasks.md
  - CLAUDE.local.md
tests:
  - null
---

## Prompt

yes update the plan, use openai agents sdk

(User confirmed: has OpenAI API key but not ChatGPT Plus. Wants OpenAI Agents SDK
instead of Custom GPT + Actions approach.)

## Response snapshot

Updated 4 artifacts to replace Custom GPT with OpenAI Agents SDK:

**research.md** — Decision 1 rewritten: Custom GPT → OpenAI Agents SDK with code
snippets showing @function_tool + RunContextWrapper[TutoringContext] pattern.

**plan.md** — Updated: Primary Dependencies (added openai-agents, httpx), Frontend
row, research decisions table (user identity now UUID via RunContextWrapper), project
structure (chatgpt-app/ → agent/ with context.py, client/, tools/), Agent Architecture
section with code skeleton.

**tasks.md** — Phase 9 replaced (3 tasks → 13 tasks: T035–T047):
T035 requirements.txt, T036 .env.example, T037 context.py, T038 BackendClient,
T039–T044 six tool files (@function_tool for each endpoint group),
T045 system_prompt.md, T046 tutor_agent.py, T047 main.py (multi-turn loop).
Phase 10 renumbered T048–T053. Total: 43 → 53 tasks.

**CLAUDE.local.md** — Technologies updated, project structure updated, recent
changes entry added.

## Outcome

- ✅ Impact: Frontend approach switched — no ChatGPT Plus needed; full code control
- 🧪 Tests: Unchanged (backend tests unaffected)
- 📁 Files: 4 files updated
- 🔁 Next prompts: /sp.implement to begin coding T001 onward
- 🧠 Reflection: RunContextWrapper is the right pattern for injecting user_id into
  all tools without cluttering the LLM's tool call parameters

## Evaluation notes (flywheel)

- Failure modes observed: None
- Graders run and results (PASS/FAIL): N/A
- Prompt variant (if applicable): Architecture switch mid-plan
- Next experiment: N/A — proceed to implementation
