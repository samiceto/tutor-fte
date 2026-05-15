from typing import Literal

from pydantic import BaseModel


class AccessCheckResult(BaseModel):
    access: Literal["granted", "denied"]
    user_id: str
    chapter_id: str
    tier: str
    reason: str | None = None
