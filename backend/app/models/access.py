from typing import Literal

from pydantic import BaseModel


class AccessCheckResult(BaseModel):
    access: Literal["granted", "denied"]
    user_id: str
    chapter_id: str
    tier: str
    reason: str | None = None


class TierStatus(BaseModel):
    user_id: str
    tier: str
    premium_until: str | None = None  # ISO-8601 UTC, or null
    seconds_remaining: int = 0  # 0 when free / expired
    premium_used: bool = False  # True once the one-time trial is consumed
    can_upgrade: bool = True  # False if currently premium or trial already used


class UpgradeResult(BaseModel):
    user_id: str
    tier: str
    premium_until: str  # ISO-8601 UTC
    seconds_remaining: int
