# Quickstart: Phase 2 — Hybrid Intelligence (Paid Premium)

**Branch**: `2-phase2-hybrid-intelligence` | **Date**: 2026-05-15

> **Prerequisites**: Phase 1 backend deployed and running. Phase 1 tests passing.
> Do not modify any Phase 1 files during Phase 2 implementation.

---

## 1. Environment Setup

Add the new Phase 2 secret to your `.env` file:

```bash
# backend/.env  (git-ignored)
OPENAI_API_KEY=sk-...          # Required for hybrid features
OPENAI_MODEL=gpt-4o-mini       # Optional; default is gpt-4o-mini
```

Update `.env.example` (committed):

```bash
# backend/.env.example
OPENAI_API_KEY=your-openai-api-key-here
OPENAI_MODEL=gpt-4o-mini
```

Install the new dependency:

```bash
cd backend
pip install openai>=1.30.0
# Then freeze:
pip freeze > requirements.txt
```

---

## 2. Promote a Test User to Premium

Phase 2 endpoints require `tier = 'premium'` in the `users` table.
Use SQLite directly or add a one-off seed script:

```bash
# Quick SQLite promotion for local dev
sqlite3 backend/tutor.db \
  "INSERT OR IGNORE INTO users (user_id, tier) VALUES ('premium-user-01', 'premium');"
```

Or via Python:

```python
# backend/scripts/promote_user.py
import asyncio
from app.db.database import async_session_maker
from app.db.models import User

async def promote(user_id: str):
    async with async_session_maker() as session:
        user = await session.get(User, user_id)
        if not user:
            session.add(User(user_id=user_id, tier="premium"))
        else:
            user.tier = "premium"
        await session.commit()
        print(f"User {user_id} is now premium.")

asyncio.run(promote("premium-user-01"))
```

---

## 3. Start the Backend

No changes to the start command:

```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

Verify the new routes are registered:

```bash
curl -s http://localhost:8000/openapi.json | python -m json.tool | grep '"/premium'
# Expected:
# "/premium/assessments/{quiz_id}/grade"
# "/premium/learning-path/{user_id}/recommend"
# "/premium/usage/{user_id}"
```

---

## 4. Smoke-Test: LLM Grading

```bash
# Grading — premium user
curl -s -X POST "http://localhost:8000/premium/assessments/quiz-001/grade" \
  -H "X-API-Key: changeme" \
  -H "X-User-ID: premium-user-01" \
  -H "Content-Type: application/json" \
  -d '{"question_index": 0, "answer_text": "A container isolates processes using Linux namespaces and cgroups, bundling the app with its dependencies so it runs the same everywhere."}' \
  | python -m json.tool
# Expected: {"quiz_id": "quiz-001", "score": ..., "correct_elements": [...], ...}

# Grading — free-tier user (gate test)
curl -s -X POST "http://localhost:8000/premium/assessments/quiz-001/grade" \
  -H "X-API-Key: changeme" \
  -H "X-User-ID: free-user-01" \
  -H "Content-Type: application/json" \
  -d '{"question_index": 0, "answer_text": "containers are like VMs"}' \
  | python -m json.tool
# Expected: 403 {"error": "premium_required", "message": "..."}
```

---

## 5. Smoke-Test: Adaptive Learning Path

```bash
curl -s "http://localhost:8000/premium/learning-path/premium-user-01/recommend" \
  -H "X-API-Key: changeme" \
  -H "X-User-ID: premium-user-01" \
  | python -m json.tool
# Expected: {"user_id": "premium-user-01", "recommendations": [...], "estimated_cost_usd": ...}
```

---

## 6. Smoke-Test: Usage / Cost Tracking

```bash
# After running at least one grading + one path call:
curl -s "http://localhost:8000/premium/usage/premium-user-01" \
  -H "X-API-Key: changeme" \
  -H "X-User-ID: premium-user-01" \
  | python -m json.tool
# Expected: {"user_id": "premium-user-01", "total_cost_usd": ..., "records": [...]}
```

---

## 7. Run Tests

```bash
cd backend

# Run only Phase 2 tests (no real LLM calls; OpenAI client is mocked)
pytest tests/premium/ -v

# Run full suite (Phase 1 + Phase 2)
pytest tests/ -v
```

---

## 8. Zero-LLM Audit (Phase 1 Routes Unchanged)

Verify no LLM imports leaked into Phase 1 routers:

```bash
grep -r "openai\|anthropic" backend/app/routers/chapters.py \
  backend/app/routers/quizzes.py \
  backend/app/routers/progress.py \
  backend/app/routers/search.py \
  backend/app/routers/access.py
# Must return nothing (empty output = pass)
```

Verify LLM calls only exist in the service layer:

```bash
grep -r "openai" backend/app/routers/
# Must only match routers/premium_*.py files
grep -r "AsyncOpenAI\|openai.chat" backend/app/services/llm_service.py
# Must return matches (confirms service layer has the calls)
```

---

## 9. Cost Estimate Summary

| Scenario | Calls | Est. cost/user/month |
|----------|-------|---------------------|
| Light (5 grading + 2 path) | 7 | ~$0.002 |
| Typical (10 grading + 5 path) | 15 | ~$0.004 |
| Heavy (30 grading + 10 path) | 40 | ~$0.009 |

All scenarios well within the $0.10/user/month SC-005 budget.

---

## 10. Deploy to Fly.io

Add the new secret before deploying:

```bash
fly secrets set OPENAI_API_KEY="sk-..."
fly deploy
```

Verify routes are live:

```bash
curl -s https://course-companion-fte.fly.dev/openapi.json \
  | python -m json.tool | grep '"/premium'
```
