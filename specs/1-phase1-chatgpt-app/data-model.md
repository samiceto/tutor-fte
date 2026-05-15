# Data Model: Phase 1 — ChatGPT App with Zero-Backend-LLM

**Branch**: `1-phase1-chatgpt-app` | **Date**: 2026-05-14

---

## Storage Split

| Store | What lives here | Technology |
|-------|----------------|------------|
| Cloudflare R2 | Chapter content, quiz definitions, BM25 section chunks | boto3 (S3-compatible) |
| SQLite (file) | Student progress, quiz submissions, user tier | SQLAlchemy 2.0 async + aiosqlite |
| In-memory (startup) | BM25 search index (rebuilt from R2 on startup) | rank_bm25 |

---

## R2 Objects

### Chapter (`chapters/ch-{NNN}.json`)

```json
{
  "id": "ch-001",
  "title": "Introduction to Containers",
  "content": "<full markdown text of chapter>",
  "order": 1,
  "tier": "free",
  "next_id": "ch-002",
  "previous_id": null,
  "tags": ["containers", "docker", "virtualisation"]
}
```

| Field | Type | Rules |
|-------|------|-------|
| `id` | string | Format `ch-{NNN}`, globally unique |
| `title` | string | Max 120 chars, non-empty |
| `content` | string | Full Markdown; served verbatim to ChatGPT |
| `order` | integer | Sequential 1…N, no gaps allowed |
| `tier` | enum | `free` or `premium` |
| `next_id` | string \| null | Must reference valid chapter id or null |
| `previous_id` | string \| null | Must reference valid chapter id or null |
| `tags` | string[] | Lowercase, kebab-case; used for BM25 index boost |

### Quiz (`quizzes/quiz-{NNN}.json`)

```json
{
  "id": "quiz-001",
  "chapter_id": "ch-001",
  "questions": [
    {
      "index": 0,
      "text": "Which of the following best describes a container?",
      "options": ["A: A full OS copy", "B: An isolated process namespace", "C: A hypervisor", "D: A VM image"]
    }
  ],
  "answer_key": ["B", "A", "C"],
  "passing_score": 70
}
```

| Field | Type | Rules |
|-------|------|-------|
| `id` | string | Format `quiz-{NNN}` |
| `chapter_id` | string | Must reference valid chapter id |
| `questions` | object[] | Min 1, max 20 questions per quiz |
| `questions[].index` | integer | 0-based, sequential |
| `questions[].text` | string | Non-empty |
| `questions[].options` | string[] | 2–4 options, prefixed `A:`, `B:`, etc. |
| `answer_key` | string[] | Length == questions length; values in `{A,B,C,D}` |
| `passing_score` | integer | Percentage 1–100; default 70 |

> **Security rule**: `answer_key` MUST NEVER be included in API responses to clients.
> The `GET /quizzes/{chapter_id}` endpoint strips this field before returning.

### Search Index (`embeddings/search-index.json`)

```json
{
  "sections": [
    {
      "id": "ch-001-s1",
      "chapter_id": "ch-001",
      "text": "A container is an isolated process namespace that shares the host kernel..."
    }
  ]
}
```

Chapters are pre-chunked into ~200-word sections. The BM25 index is built in memory
at startup from this file; no LLM inference used.

---

## SQLite Tables

### `users`

```sql
CREATE TABLE users (
    user_id   TEXT PRIMARY KEY,
    tier      TEXT NOT NULL DEFAULT 'free'
                   CHECK (tier IN ('free', 'premium')),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

| Column | Type | Rules |
|--------|------|-------|
| `user_id` | TEXT PK | Provided by ChatGPT App; opaque identifier |
| `tier` | TEXT | `free` or `premium`; default `free` |
| `created_at` | DATETIME | Auto-set on first access |

### `student_progress`

```sql
CREATE TABLE student_progress (
    user_id             TEXT NOT NULL REFERENCES users(user_id),
    chapter_id          TEXT NOT NULL,
    completed_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, chapter_id)
);
```

State transition: `not_started → completed` (idempotent upsert; no double-counting).

### `quiz_submissions`

```sql
CREATE TABLE quiz_submissions (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    quiz_id     TEXT NOT NULL,
    user_id     TEXT NOT NULL REFERENCES users(user_id),
    answers     TEXT NOT NULL,   -- JSON array of answer strings
    score       INTEGER NOT NULL CHECK (score BETWEEN 0 AND 100),
    graded_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

### `streaks` (derived view, not a table)

Streak is computed at query time:

```sql
-- Days since last activity
SELECT
    COUNT(DISTINCT DATE(completed_at)) AS study_days,
    MAX(completed_at) AS last_active_date
FROM student_progress
WHERE user_id = ?
  AND completed_at >= DATE('now', '-30 days');
```

Streak logic: consecutive calendar days with at least one chapter completion.

---

## Entity Relationships

```
users ──< student_progress (one user → many completions)
users ──< quiz_submissions  (one user → many quiz attempts)

chapters (R2) ──< quizzes (R2)      (one chapter → one quiz)
chapters (R2) ──< student_progress  (one chapter → many completions)
quizzes  (R2) ──< quiz_submissions  (one quiz → many attempts)
```

---

## Validation Rules Summary

| Rule | Where enforced |
|------|---------------|
| `answer_key` never in API response | `GET /quizzes/{id}` serialiser |
| `tier` must be `free` or `premium` | SQLite CHECK + Pydantic enum |
| Chapter `order` must be unique and gapless | Seed script validation |
| `next_id` / `previous_id` must be valid or null | Seed script validation |
| Quiz answers length must equal `answer_key` length | `POST /quizzes/{id}/submit` validator |
| `score` is 0–100 integer | SQLite CHECK + computed at grading time |
| User upsert on first access | Progress endpoint; creates `users` row if absent |
