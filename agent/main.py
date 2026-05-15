"""Entry point for the Cloud-Native Python Tutor agent (multi-turn CLI)."""

import asyncio
import os
import sys
import uuid

from dotenv import load_dotenv

load_dotenv()

from agents import Runner

from agent.context import TutoringContext
from agent.tutor_agent import build_tutor_agent


def _require_env(name: str) -> str:
    val = os.getenv(name)
    if not val:
        print(f"ERROR: {name} is not set. Copy .env.example → .env and fill it in.")
        sys.exit(1)
    return val


async def chat(user_id: str) -> None:
    backend_url = _require_env("BACKEND_URL")
    backend_api_key = _require_env("BACKEND_API_KEY")

    ctx = TutoringContext(
        user_id=user_id,
        backend_url=backend_url,
        backend_api_key=backend_api_key,
    )

    agent = build_tutor_agent()
    history: list[dict] = []

    print(f"\n{'='*60}")
    print("  Cloud-Native Python Tutor  (type 'quit' to exit)")
    print(f"  Session: {user_id}")
    print(f"{'='*60}\n")

    # Kick off the session with a greeting turn
    initial_message = "Hello! I'm starting a new tutoring session."
    result = await Runner.run(agent, initial_message, context=ctx)
    print(f"Tutor: {result.final_output}\n")
    history = result.to_input_list()

    while True:
        try:
            user_input = input("You: ").strip()
        except (EOFError, KeyboardInterrupt):
            print("\nGoodbye!")
            break

        if not user_input:
            continue
        if user_input.lower() in {"quit", "exit", "bye"}:
            print("Tutor: Goodbye! Keep learning! 🚀")
            break

        history.append({"role": "user", "content": user_input})
        result = await Runner.run(agent, history, context=ctx)
        print(f"\nTutor: {result.final_output}\n")
        history = result.to_input_list()


def main() -> None:
    user_id = os.getenv("TUTOR_USER_ID") or f"user-{uuid.uuid4().hex[:8]}"
    asyncio.run(chat(user_id))


if __name__ == "__main__":
    main()
