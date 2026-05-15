from agents import function_tool, RunContextWrapper

from agent.client.backend import BackendClient
from agent.context import TutoringContext


@function_tool
def check_access(
    wrapper: RunContextWrapper[TutoringContext],
    chapter_id: str,
) -> str:
    """Check whether the student has access to a chapter (free vs premium gate).

    Args:
        chapter_id: The chapter to check access for (e.g. ch-006).
    """
    ctx = wrapper.context
    client = BackendClient(ctx.backend_url, ctx.backend_api_key, ctx.user_id)
    try:
        result = client.check_access(chapter_id, ctx.user_id)
    except Exception as e:
        return f"Error checking access: {e}"

    if result.get("access") == "granted":
        return f"Access GRANTED to {chapter_id} (your tier: {result.get('tier', 'free')})"
    return (
        f"Access DENIED to {chapter_id}.\n"
        f"Reason: {result.get('reason', 'Premium content')}\n"
        f"Your tier: {result.get('tier', 'free')}"
    )
