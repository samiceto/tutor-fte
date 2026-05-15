# Quickstart: Phase 1 — Course Companion FTE

**Branch**: `1-phase1-chatgpt-app` | **Date**: 2026-05-14

---

## Prerequisites

- Python 3.12+
- Cloudflare R2 bucket created (note: Account ID, Access Key, Secret Key, Bucket Name)
- OpenAI account (to publish the Custom GPT)

---

## 1. Clone & Install

```bash
git clone <repo-url>
cd tutor_fte
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
```

---

## 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with your real values:
#   R2_ENDPOINT_URL=https://<account-id>.r2.cloudflarestorage.com
#   R2_ACCESS_KEY_ID=...
#   R2_SECRET_ACCESS_KEY=...
#   R2_BUCKET_NAME=course-companion
#   DATABASE_URL=sqlite+aiosqlite:///./tutor.db
#   API_KEY=<choose a strong random string>
```

---

## 3. Seed Course Content into R2

```bash
python scripts/seed_content.py
# Uploads content/chapters/*.json and content/quizzes/*.json to R2
# Also generates and uploads embeddings/search-index.json
```

Verify:
```bash
python scripts/verify_seed.py
# Should print: ✅ 10 chapters, 10 quizzes, search index uploaded
```

---

## 4. Start the Backend

```bash
uvicorn app.main:app --reload --port 8000
```

Open `http://localhost:8000/docs` — confirm all 10 endpoints appear.

**Smoke tests**:
```bash
# Content delivery
curl -H "X-API-Key: $API_KEY" -H "X-User-ID: test-user" \
  http://localhost:8000/chapters/ch-001

# Search
curl -H "X-API-Key: $API_KEY" -H "X-User-ID: test-user" \
  "http://localhost:8000/search?q=docker+container"

# Access gate (free user, premium chapter)
curl -H "X-API-Key: $API_KEY" \
  "http://localhost:8000/access/check?chapter_id=ch-006&user_id=test-user"
```

---

## 5. Deploy Backend (Fly.io)

```bash
fly launch --name course-companion --region ord
fly secrets set API_KEY=<your-api-key> \
  R2_ENDPOINT_URL=<url> R2_ACCESS_KEY_ID=<key> \
  R2_SECRET_ACCESS_KEY=<secret> R2_BUCKET_NAME=<bucket>
fly deploy
```

Note the HTTPS URL: `https://course-companion.fly.dev`

---

## 6. Configure the Custom GPT (ChatGPT App)

1. Go to **https://chat.openai.com** → your profile → **My GPTs** → **Create a GPT**
2. In **Configure** tab:
   - **Name**: Cloud-Native Python Tutor
   - **Description**: Your 24/7 Cloud-Native Python tutor
   - **Instructions**: Paste contents of `chatgpt-app/system-prompt.md`
3. In **Actions** tab → **Create new action**:
   - Paste contents of `chatgpt-app/openapi-actions.yaml`
   - Update `servers[0].url` to your Fly.io URL
   - **Authentication**: API Key → Header → `X-API-Key` → paste your API_KEY
4. **Save** and test in the preview pane

---

## 7. Validate End-to-End

Run these checks manually in the ChatGPT App preview:

| Test | Expected |
|------|---------|
| "Start the course" | GPT calls `/chapters/ch-001`, explains Chapter 1 |
| "What's next?" | GPT calls `/chapters/ch-001/next`, presents Chapter 2 |
| "What is a container?" | GPT calls `/search?q=container`, answers from retrieved sections |
| "Quiz me on Chapter 1" | GPT calls `/quizzes/ch-001`, presents questions |
| Submit a quiz answer | GPT calls `/quizzes/quiz-001/submit`, shows score |
| "Show my progress" | GPT calls `/progress/test-user`, reports completion |
| Request premium chapter (free user) | GPT calls `/access/check`, explains upgrade gracefully |

All 7 checks passing = Phase 1 complete ✅

---

## 8. Zero-LLM Compliance Audit

Before declaring Phase 1 done:

```bash
# Check for any LLM API imports in backend
grep -r "openai\|anthropic\|together\|replicate\|litellm" backend/app/
# Expected: no output

# Check for any HTTP calls to LLM providers
grep -r "api.openai.com\|api.anthropic.com" backend/app/
# Expected: no output
```

Both checks must return empty. Any hit = disqualification risk.
