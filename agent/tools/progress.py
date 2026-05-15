from agents import function_tool, RunContextWrapper

from agent.client.backend import BackendClient
from agent.context import TutoringContext


@function_tool
def get_progress(wrapper: RunContextWrapper[TutoringContext]) -> str:
    """Get the student's current learning progress: completed chapters, streak, and quiz scores."""
    ctx = wrapper.context
    client = BackendClient(ctx.backend_url, ctx.backend_api_key, ctx.user_id)
    try:
        p = client.get_progress(ctx.user_id)
    except Exception as e:
        return f"Error retrieving progress: {e}"

    ctx.completed_chapters = p.get("completed_chapters", [])
    scores_lines = [f"  {qid}: {score}%" for qid, score in p.get("quiz_scores", {}).items()]
    return (
        f"User: {p['user_id']} ({p.get('tier', 'free')} tier)\n"
        f"Completed chapters: {p.get('completed_chapters', [])}\n"
        f"Streak: {p.get('streak_days', 0)} day(s)\n"
        f"Total chapters: {p.get('total_chapters', 0)}\n"
        f"Quiz scores:\n" + ("\n".join(scores_lines) if scores_lines else "  None yet")
    )


@function_tool
def update_progress(
    wrapper: RunContextWrapper[TutoringContext],
    chapter_id: str,
) -> str:
    """Mark a chapter as completed for the student and update their progress.

    Args:
        chapter_id: The chapter to mark complete (e.g. ch-001).
    """
    ctx = wrapper.context
    client = BackendClient(ctx.backend_url, ctx.backend_api_key, ctx.user_id)
    try:
        p = client.update_progress(ctx.user_id, chapter_id)
    except Exception as e:
        return f"Error updating progress: {e}"

    ctx.completed_chapters = p.get("completed_chapters", [])
    return (
        f"Chapter {chapter_id} marked complete!\n"
        f"Total completed: {len(p.get('completed_chapters', []))} / {p.get('total_chapters', 0)}\n"
        f"Streak: {p.get('streak_days', 0)} day(s)"
    )
