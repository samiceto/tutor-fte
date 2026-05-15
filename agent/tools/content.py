from agents import function_tool, RunContextWrapper

from agent.client.backend import BackendClient
from agent.context import TutoringContext


@function_tool
def list_chapters(wrapper: RunContextWrapper[TutoringContext]) -> str:
    """List all available Cloud-Native Python chapters with their titles, order, and tier (free/premium)."""
    ctx = wrapper.context
    client = BackendClient(ctx.backend_url, ctx.backend_api_key, ctx.user_id)
    data = client.list_chapters()
    chapters = data.get("chapters", [])
    lines = [f"- {c['id']}: {c['title']} (order {c['order']}, {c['tier']})" for c in chapters]
    return "\n".join(lines) if lines else "No chapters found."


@function_tool
def get_chapter(wrapper: RunContextWrapper[TutoringContext], chapter_id: str) -> str:
    """Retrieve the full content of a specific chapter by its ID (e.g. ch-001).

    Args:
        chapter_id: The chapter identifier like ch-001, ch-002, etc.
    """
    ctx = wrapper.context
    client = BackendClient(ctx.backend_url, ctx.backend_api_key, ctx.user_id)
    try:
        chapter = client.get_chapter(chapter_id)
    except Exception as e:
        return f"Error retrieving chapter {chapter_id}: {e}"
    ctx.current_chapter_id = chapter.get("id")
    return (
        f"# {chapter['title']}\n\n"
        f"**Tier**: {chapter['tier']} | **Order**: {chapter['order']}\n\n"
        f"{chapter.get('content', 'No content available.')}"
    )
