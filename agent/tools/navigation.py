from agents import function_tool, RunContextWrapper

from agent.client.backend import BackendClient
from agent.context import TutoringContext


@function_tool
def get_next_chapter(wrapper: RunContextWrapper[TutoringContext], chapter_id: str) -> str:
    """Get the next chapter after the given chapter ID.

    Args:
        chapter_id: The current chapter ID (e.g. ch-001).
    """
    ctx = wrapper.context
    client = BackendClient(ctx.backend_url, ctx.backend_api_key, ctx.user_id)
    try:
        chapter = client.get_next_chapter(chapter_id)
    except Exception as e:
        return f"Error: {e}"
    if chapter.get("complete"):
        return "You have reached the end of the course. Congratulations!"
    ctx.current_chapter_id = chapter.get("id")
    return f"Next chapter: {chapter['id']} — {chapter['title']} ({chapter['tier']})"


@function_tool
def get_previous_chapter(wrapper: RunContextWrapper[TutoringContext], chapter_id: str) -> str:
    """Get the previous chapter before the given chapter ID.

    Args:
        chapter_id: The current chapter ID (e.g. ch-002).
    """
    ctx = wrapper.context
    client = BackendClient(ctx.backend_url, ctx.backend_api_key, ctx.user_id)
    try:
        chapter = client.get_previous_chapter(chapter_id)
    except Exception as e:
        return f"Error: {e}"
    ctx.current_chapter_id = chapter.get("id")
    return f"Previous chapter: {chapter['id']} — {chapter['title']} ({chapter['tier']})"
