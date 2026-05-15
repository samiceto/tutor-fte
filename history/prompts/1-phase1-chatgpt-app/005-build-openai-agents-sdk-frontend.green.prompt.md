---
id: "005"
title: Build OpenAI Agents SDK Frontend
stage: green
date: 2026-05-15
surface: agent
model: claude-sonnet-4-6
feature: 1-phase1-chatgpt-app
branch: 1-phase1-chatgpt-app
user: Sami Ullah
command: (continued from previous session — Phase 9 T035-T047)
labels: ["agents-sdk","frontend","tools","multi-turn","implementation"]
links:
  spec: specs/1-phase1-chatgpt-app/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - agent/__init__.py
  - agent/requirements.txt
  - agent/.env.example
  - agent/.env
  - agent/context.py
  - agent/client/backend.py
  - agent/tools/content.py
  - agent/tools/navigation.py
  - agent/tools/search.py
  - agent/tools/quiz.py
  - agent/tools/progress.py
  - agent/tools/access.py
  - agent/system_prompt.md
  - agent/tutor_agent.py
  - agent/main.py
  - .gitignore
tests:
  - BackendClient smoke test (all 10 methods verified against live backend)
  - All agent module imports verified (10 tools loaded)
---

## Prompt

(Session resumed from compacted context — continuing Phase 9 T035-T047: build OpenAI Agents SDK frontend)

## Response snapshot

Completed Phase 9 in full:
- Verified backend smoke test passes for all 6 user stories (US1-US5+US3 quiz)
- Built `agent/` directory with OpenAI Agents SDK frontend:
  - `context.py`: TutoringContext dataclass with user_id, backend_url/key, current_chapter_id, completed_chapters
  - `client/backend.py`: BackendClient with sync httpx calls for all 10 backend endpoints
  - `tools/content.py`: list_chapters, get_chapter (RunContextWrapper-aware)
  - `tools/navigation.py`: get_next_chapter, get_previous_chapter
  - `tools/search.py`: search_content (BM25 keyword search)
  - `tools/quiz.py`: get_quiz, submit_quiz
  - `tools/progress.py`: get_progress, update_progress
  - `tools/access.py`: check_access (freemium gate)
  - `system_prompt.md`: tutor persona + behavior rules
  - `tutor_agent.py`: Agent with gpt-4o-mini + all 10 @function_tool tools
  - `main.py`: async multi-turn CLI conversation loop using result.to_input_list()
- Installed openai-agents SDK in agent/.venv
- All 10 BackendClient methods verified against running backend

## Outcome

- ✅ Impact: Phase 9 complete — full OpenAI Agents SDK frontend with 10 function tools wired to FastAPI backend; Zero-Backend-LLM constraint preserved (backend makes no LLM calls)
- 🧪 Tests: BackendClient smoke test confirmed all 10 methods return correct data from live backend; all module imports verified
- 📁 Files: 15 new files created in agent/ directory
- 🔁 Next prompts: T048-T053 — contract tests, zero-LLM audit, backend README, Fly.io deploy, e2e validation, pytest
- 🧠 Reflection: Using RunContextWrapper[TutoringContext] for all tools lets user_id flow from context automatically — no per-tool parameter needed for auth

## Evaluation notes (flywheel)

- Failure modes observed: UID is a readonly bash variable (system user ID) — used USER_ID instead in smoke tests
- Graders run and results (PASS/FAIL): BackendClient integration test PASS; agent construction PASS
- Prompt variant (if applicable): null
- Next experiment: Test full e2e with real OPENAI_API_KEY before Fly.io deploy
