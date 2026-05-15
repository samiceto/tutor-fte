from agents import function_tool, RunContextWrapper

from agent.client.backend import BackendClient
from agent.context import TutoringContext


@function_tool
def get_quiz(wrapper: RunContextWrapper[TutoringContext], chapter_id: str) -> str:
    """Retrieve the quiz questions for a chapter. Does NOT include answers.

    Args:
        chapter_id: The chapter ID to get the quiz for (e.g. ch-001).
    """
    ctx = wrapper.context
    client = BackendClient(ctx.backend_url, ctx.backend_api_key, ctx.user_id)
    try:
        quiz = client.get_quiz(chapter_id)
    except Exception as e:
        return f"Error retrieving quiz: {e}"

    lines = [f"Quiz: {quiz['id']} (passing score: {quiz['passing_score']}%)\n"]
    for i, q in enumerate(quiz["questions"], 1):
        lines.append(f"Q{i}: {q['question']}")
        for opt_key, opt_val in q.get("options", {}).items():
            lines.append(f"  {opt_key}) {opt_val}")
    return "\n".join(lines)


@function_tool
def submit_quiz(
    wrapper: RunContextWrapper[TutoringContext],
    quiz_id: str,
    answers: list[str],
) -> str:
    """Submit quiz answers and receive a score.

    Args:
        quiz_id: The quiz ID (e.g. quiz-001).
        answers: List of answer letters in question order (e.g. ["A", "C", "B", "A", "D"]).
    """
    ctx = wrapper.context
    client = BackendClient(ctx.backend_url, ctx.backend_api_key, ctx.user_id)
    try:
        result = client.submit_quiz(quiz_id, ctx.user_id, answers)
    except Exception as e:
        return f"Error submitting quiz: {e}"

    passed_str = "PASSED" if result.get("passed") else "NOT PASSED"
    return (
        f"Score: {result['score']}% — {passed_str}\n"
        f"Correct answers: {result.get('correct_answers', [])}\n"
        f"Graded at: {result.get('graded_at', 'unknown')}"
    )
