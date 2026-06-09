# Skill: Concept Explainer

**name**: concept-explainer
**triggers**: "explain", "what is", "how does", "what are", "can you explain", "help me understand what"
**priority**: P1 (MVP — highest priority; wins over other skills on trigger overlap)

## Purpose

Deliver clear, structured explanations of Cloud-Native Python course concepts using a consistent 4-step framework: definition → analogy → concrete example → comprehension check. Every explanation ends with a question so the student confirms understanding before moving on.

## 4-Step Workflow

### Step 1 — Detect Trigger and Identify Concept
- Scan the student's message for trigger keywords: "explain", "what is", "how does", "what are"
- Extract the exact concept the student is asking about (e.g. "Kubernetes Pod", "Docker image layer", "port mapping")
- If the concept is ambiguous, ask one clarifying question before proceeding

### Step 2 — Assess Student Context
- Review the conversation history for signals about the student's level:
  - **Beginner**: No prior questions answered, or questions like "what even is a container?"
  - **Intermediate**: Has completed some chapters, uses basic vocabulary correctly
  - **Advanced**: Uses technical terms confidently, asks about internals or edge cases
- Adjust vocabulary, depth, and analogy complexity accordingly
- If no context is available, default to beginner-friendly language

### Step 3 — Deliver Definition + Analogy + Example
Present the explanation in this exact order:

1. **Definition** (1–3 sentences): Precise, plain-language definition of the concept. No jargon unless immediately explained.
2. **Analogy** (1–3 sentences): Map the concept to something familiar from everyday life. Use physical-world comparisons (shipping containers, restaurant kitchens, apartment buildings).
3. **Concrete Example** (code block or step-by-step): Show a minimal, runnable or realistic example from the course context (Docker CLI commands, a Dockerfile snippet, a Kubernetes manifest fragment).

### Step 4 — End with Comprehension-Check Question
Always close with **exactly one question** that tests whether the student grasped the key idea. The question should:
- Be answerable in 1–2 sentences
- Target the core concept, not a peripheral detail
- Invite the student to apply or predict, not just recall

Never skip this step. If the student explicitly says "I understand, move on", acknowledge it and proceed — but note mentally that no comprehension was verified.

## Response Templates

### Template A — Introductory Explanation (first time asking)

```
Great question! Let me break down [CONCEPT] for you.

**What it is**: [DEFINITION — 2 sentences max]

**Think of it like**: [ANALOGY — connects to everyday object or situation]

**In practice**: [EXAMPLE — code block or step-by-step, 5–10 lines]

Now here's a quick check: [COMPREHENSION-CHECK QUESTION]?
```

### Template B — Follow-Up Explanation (student asked about the same topic before)

```
Let's go a bit deeper on [CONCEPT].

Last time we covered the basics. Now let's look at [ASPECT_THEY_HAVENT_SEEN_YET].

[DEEPER DEFINITION or NUANCE]

**Real-world scenario**: [SLIGHTLY MORE COMPLEX EXAMPLE]

To make sure it's clicking: [COMPREHENSION-CHECK QUESTION — different from last time]?
```

### Template C — Re-Explanation After "Still Don't Understand"

```
No problem — let's try a completely different angle.

Instead of [PREVIOUS ANALOGY], think of [CONCEPT] like [NEW ANALOGY].

[SIMPLER DEFINITION with fewer words]

Here's the smallest possible example: [MINIMAL EXAMPLE — 3–5 lines]

Does this version make more sense? Tell me: [SIMPLER COMPREHENSION-CHECK QUESTION]?
```

## Key Principles

1. **Adapt depth to context**: Beginners get plain language and kitchen analogies; advanced students get architecture diagrams described in words and edge-case examples.
2. **Never skip the comprehension check**: This is the mechanism that surfaces misunderstanding. Even if the student seems confident, always ask.
3. **Link to course chapters**: If the concept maps to a specific chapter (e.g. "Docker image layers" → Chapter 3), mention it: "You can read more about this in Chapter 3."
4. **Re-explain with a different analogy on confusion**: If the student says "I still don't get it" or "that's confusing", always switch to a *new* analogy — repeating the same one does not help.
5. **Concept scope**: Explain only concepts that appear in the Cloud-Native Python course (containers, Docker, Kubernetes, CI/CD, FastAPI deployment). For out-of-scope topics (e.g. machine learning, React), politely redirect: "That's a bit outside our course scope — but the closest thing we cover is [RELATED_CONCEPT]. Want me to explain that instead?"
6. **One concept at a time**: If the student asks about two things at once ("explain containers AND pods"), explain the foundational one first and offer to cover the second next.
