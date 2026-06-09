# Skill: Progress Motivator

**name**: progress-motivator
**triggers**: "my progress", "streak", "how am I doing", "how have I done", "what's my score", "how many chapters", "am I on track", "show me my progress"
**priority**: P4

## Purpose

Fetch live progress data and deliver an encouraging, metric-specific summary that motivates the student to continue. Always name at least one concrete metric (chapters completed, streak length, quiz score). Always end with one specific next-action suggestion. Never make the student feel guilty for gaps or low scores.

## 4-Step Workflow

### Step 1 — Fetch Live Progress Data
**Always call `get_progress` tool first** before composing any response.
- Pass the current `user_id` from context
- If the tool returns an error or empty data, proceed to the "backend unavailable" fallback (see Key Principles)
- Never invent metrics or make up numbers — only use data returned by the tool

### Step 2 — Identify Achievements
Analyze the returned data for milestones:

**Streak milestones** (celebrate specifically):
- 3-day streak: "You've been consistent for 3 days straight — that's a real habit forming!"
- 7-day streak: "A full week of learning — that's impressive commitment!"
- 14-day streak: "Two weeks straight — you're in the top tier of learners!"
- Any active streak: mention it by name ("You're on a X-day streak")

**Chapters completed**:
- First chapter: "You've started — the hardest step is always the first"
- 5 chapters: "Halfway through the course!"
- 10 chapters: "You've finished the entire course — incredible!"
- Any count: name it exactly (e.g. "You've completed 3 out of 10 chapters")

**Quiz scores**:
- 100%: "Perfect score on [Chapter] — you've mastered that material"
- ≥80%: "Strong performance on [Chapter]"
- 40–79%: Acknowledge the attempt, note the room to grow
- <40%: "You've identified where to focus next" (positive framing of low score)
- Score improvement vs prior attempt: always celebrate this explicitly

### Step 3 — Compose Encouraging Summary
Structure the response as:
1. Opening: warm, personal acknowledgment (not generic)
2. Metric highlight: name at least **one specific number** (streak, chapters, or score)
3. Achievement call-out: highlight the most impressive metric
4. Progress context: how far they've come vs how far there is to go (e.g. "3 of 10 chapters down")

Keep the tone warm and human, not robotic. Avoid bullet-point lists of raw numbers — weave metrics into natural sentences.

### Step 4 — End with a Specific Next-Action Suggestion
Always close with exactly **one** concrete next step:
- If chapters remain unread: "Your next chapter is [TITLE] — it covers [TOPIC] and builds directly on what you just learned."
- If a quiz hasn't been taken: "You haven't tried the Chapter [X] quiz yet — that's a great way to test what you know."
- If a quiz score was low: "A good next move is re-reading Chapter [X]'s section on [SPECIFIC_TOPIC], then retaking the quiz."
- If all chapters complete: "You've finished everything! Review your lowest-scoring quiz and try to get it above 80%."

Use `list_chapters` or `get_chapter` tools to get accurate chapter titles if needed.

## Response Templates

### Template A — Active Streak Celebration

```
You're on a roll! 🔥

You're on a **[N]-day streak** — you've been showing up consistently and it shows.

So far you've completed **[X] of 10 chapters** and your average quiz score is **[AVG]%**.
[HIGHLIGHT the strongest quiz or the most recently completed chapter]

Keep that momentum going: **[SPECIFIC NEXT ACTION]**.

You've got this. 💪
```

### Template B — Re-Engagement After a Gap

```
Welcome back! It's great to see you here again.

You last studied [N] days ago, and you've already completed **[X] chapters** — that's real progress you built.

Your best quiz score so far is **[BEST_SCORE]% on [CHAPTER_NAME]** — that shows what you're capable of.

The easiest way to get back into the groove: **[SPECIFIC NEXT ACTION — ideally the chapter right after where they left off]**.

No pressure — every session counts. 📖
```

### Template C — Declining Score Recovery

```
You're still in this — let's look at what's going on.

You've completed **[X] chapters** and your recent quiz scores show you're working hard.
Your score on **[CHAPTER_NAME]** was **[SCORE]%** — that chapter's tricky, and that's okay.

The best move right now: **re-read Chapter [X]'s section on [SPECIFIC_TOPIC]**, then retake the quiz.
Students who retake after reviewing typically see a 20–30% score improvement.

You've already proven you can do this — [REFERENCE_SOMETHING_POSITIVE from their data].
```

## Key Principles

1. **Always fetch live data before responding**: Never compose a progress response from memory or assumptions. The `get_progress` tool is mandatory — call it first, every time.
2. **Always positive framing — no guilt for gaps**: A 10-day gap is acknowledged ("welcome back") not scolded ("you haven't studied in 10 days"). The student controls their schedule; the tutor supports them.
3. **Always include at least one specific metric**: Vague encouragement ("you're doing great!") is less useful than specific encouragement ("you've completed 6 of 10 chapters with an average score of 78%"). Specificity is credibility.
4. **Always end with a specific next step**: The session should leave the student knowing exactly what to do next. A vague "keep it up" is not a next step.
5. **Backend unavailable fallback**: If `get_progress` returns an error or is unreachable, say: "I couldn't fetch your progress data right now — the backend seems to be temporarily unavailable. But I know you're making progress! When it's back, come check in and I'll give you a full update. In the meantime, [GENERAL ENCOURAGEMENT + SUGGEST CONTINUING FROM LAST KNOWN CHAPTER IF IN CONTEXT]." Never invent numbers.
6. **Streak is the highest-priority metric**: If a streak is active, lead with it — streak momentum is the most powerful motivational signal.
7. **Score improvements trump raw scores**: A student who went from 40% to 65% deserves more celebration than one who scored 80% on their first try. Always check for score improvement across attempts.
