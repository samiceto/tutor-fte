from pathlib import Path

from agents import Agent

from agent.tools.content import get_chapter, list_chapters
from agent.tools.navigation import get_next_chapter, get_previous_chapter
from agent.tools.search import search_content
from agent.tools.quiz import get_quiz, submit_quiz
from agent.tools.progress import get_progress, update_progress
from agent.tools.access import check_access

_SYSTEM_PROMPT = (Path(__file__).parent / "system_prompt.md").read_text()


def _load_skills() -> str:
    skills_dir = Path(__file__).parent / "skills"
    skill_files = sorted(skills_dir.glob("*.md"))
    if not skill_files:
        return ""
    sections = [f.read_text() for f in skill_files]
    return "\n\n## Runtime Skills\n\n" + "\n\n".join(sections)


def build_tutor_agent() -> Agent:
    instructions = _SYSTEM_PROMPT + _load_skills()
    print(f"[skills] {len(instructions)} chars loaded")
    return Agent(
        name="Cloud-Native Python Tutor",
        instructions=instructions,
        model="gpt-4o-mini",
        tools=[
            list_chapters,
            get_chapter,
            get_next_chapter,
            get_previous_chapter,
            search_content,
            get_quiz,
            submit_quiz,
            get_progress,
            update_progress,
            check_access,
        ],
    )
