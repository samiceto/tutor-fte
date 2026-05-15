from agents import function_tool, RunContextWrapper

from agent.client.backend import BackendClient
from agent.context import TutoringContext


@function_tool
def search_content(
    wrapper: RunContextWrapper[TutoringContext],
    query: str,
    limit: int = 3,
) -> str:
    """Search Cloud-Native Python course content using keyword search (BM25).

    Args:
        query: The search keywords (e.g. 'kubernetes pods', 'dockerfile layers').
        limit: Number of results to return (1-10, default 3).
    """
    ctx = wrapper.context
    client = BackendClient(ctx.backend_url, ctx.backend_api_key, ctx.user_id)
    try:
        data = client.search(query, limit)
    except Exception as e:
        return f"Search error: {e}"
    sections = data.get("sections", [])
    if not sections:
        return "No results found for your query."
    parts = []
    for s in sections:
        parts.append(
            f"[{s['chapter_id']} / {s['section_title']}]\n{s['text']}"
        )
    return "\n\n---\n\n".join(parts)
