# Course Companion FTE — Hackathon IV / Phase 1

Cloud-Native Python tutoring assistant with a **Zero-Backend-LLM** architecture.

## Architecture

```
agent/          OpenAI Agents SDK (Python CLI)
  └── 10 @function_tool wrappers → HTTPS calls to backend
backend/        FastAPI (Python 3.12) — zero LLM inference
  ├── Cloudflare R2  — chapter & quiz content
  ├── SQLite (Fly volume) — progress & quiz submissions
  └── BM25 (rank_bm25) — deterministic keyword search
```

The backend is a pure data API. All intelligence lives in the agent layer.

## Live backend

```
https://course-companion-fte.fly.dev
```

Authentication: `X-API-Key: course-companion-secret-2026`

## Quick start

### Run the tutor agent (CLI)

```bash
cd agent
cp .env.example .env          # add your OPENAI_API_KEY
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/python3 -m agent.main
```

### Run the backend locally

```bash
cd backend
cp .env.example .env          # fill R2 credentials
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/uvicorn app.main:app --reload --port 8000
```

### Seed R2 content (first time only)

```bash
cd backend && .venv/bin/python3 scripts/seed_content.py
```

### Run tests

```bash
cd backend && .venv/bin/pytest tests/ -v
# requires local backend running on :8000
```

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Liveness check |
| GET | `/chapters` | List all 10 chapters |
| GET | `/chapters/{id}` | Chapter content |
| GET | `/chapters/{id}/next` | Next chapter (or course_complete) |
| GET | `/chapters/{id}/previous` | Previous chapter |
| GET | `/search?q=...` | BM25 keyword search |
| GET | `/quizzes/{chapter_id}` | Quiz questions (no answers) |
| POST | `/quizzes/{quiz_id}/submit` | Grade quiz submission |
| GET | `/progress/{user_id}` | Student progress & streak |
| PUT | `/progress/{user_id}` | Mark chapter complete |
| GET | `/access/check` | Freemium access gate |

All endpoints require `X-API-Key` header. Chapter/quiz endpoints also require `X-User-Id`.

## Course content

10 chapters of Cloud-Native Python:

| # | Title | Tier |
|---|-------|------|
| 1 | Containers vs Virtual Machines | Free |
| 2 | Docker Basics | Free |
| 3 | Dockerfile and Image Layers | Free |
| 4 | Docker Compose | Free |
| 5 | Introduction to Kubernetes | Free |
| 6 | Pods and Deployments | Premium |
| 7 | Services and Networking | Premium |
| 8 | ConfigMaps and Secrets | Premium |
| 9 | FastAPI on Kubernetes | Premium |
| 10 | CI/CD Pipelines | Premium |

## Constitution principles enforced

- **Zero-Backend-LLM**: `grep -r "openai\|anthropic" backend/app/` returns nothing
- **Freemium gate**: chapters 6–10 return `access=denied` for free-tier users
- **Answer key protection**: `answer_key` never appears in API responses
- **Secrets in env**: `.env` excluded from image via `.dockerignore`
