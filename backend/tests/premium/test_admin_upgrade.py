from datetime import datetime, timedelta

from app.core.config import settings
from app.db.models import User

# verify_api_key compares against the configured settings.api_key.
API = {"X-API-Key": settings.api_key}


async def test_upgrade_grants_timed_premium(free_client):
    # free-user starts free
    r = await free_client.get("/admin/status/free-user", headers=API)
    assert r.status_code == 200
    assert r.json()["tier"] == "free"
    assert r.json()["seconds_remaining"] == 0

    # upgrade (X-User-Id=free-user comes from the fixture)
    r = await free_client.post("/admin/upgrade", headers=API)
    assert r.status_code == 200
    body = r.json()
    assert body["tier"] == "premium"
    assert body["seconds_remaining"] > 0
    assert body["premium_until"]

    # status now reflects premium with a live countdown
    r = await free_client.get("/admin/status/free-user", headers=API)
    assert r.json()["tier"] == "premium"
    assert r.json()["seconds_remaining"] > 0


async def test_upgrade_requires_api_key(free_client):
    r = await free_client.post("/admin/upgrade")  # no X-API-Key
    assert r.status_code == 401


async def test_expired_premium_auto_reverts_to_free(free_client, test_db):
    _engine, TestSession = test_db
    async with TestSession() as db:
        user = await db.get(User, "free-user")
        user.tier = "premium"
        user.premium_until = datetime.utcnow() - timedelta(seconds=1)  # already expired
        await db.commit()

    r = await free_client.get("/admin/status/free-user", headers=API)
    assert r.status_code == 200
    assert r.json()["tier"] == "free"
    assert r.json()["seconds_remaining"] == 0

    # the underlying row was reverted, not just the response
    async with TestSession() as db:
        user = await db.get(User, "free-user")
        assert user.tier == "free"
        assert user.premium_until is None


async def test_permanent_premium_not_reverted(premium_client):
    # premium-user has premium_until = NULL → permanent, never expires
    r = await premium_client.get("/admin/status/premium-user", headers=API)
    assert r.status_code == 200
    assert r.json()["tier"] == "premium"


async def test_upgrade_is_one_time(free_client):
    r1 = await free_client.post("/admin/upgrade", headers=API)
    assert r1.status_code == 200

    # a second upgrade is rejected — the trial is one-time
    r2 = await free_client.post("/admin/upgrade", headers=API)
    assert r2.status_code == 409
    assert r2.json()["detail"]["error"] == "premium_trial_used"

    s = await free_client.get("/admin/status/free-user", headers=API)
    body = s.json()
    assert body["premium_used"] is True
    assert body["can_upgrade"] is False


async def test_trial_stays_used_after_expiry(free_client, test_db):
    await free_client.post("/admin/upgrade", headers=API)

    # force the granted window to be expired
    _engine, TestSession = test_db
    async with TestSession() as db:
        user = await db.get(User, "free-user")
        user.premium_until = datetime.utcnow() - timedelta(seconds=1)
        await db.commit()

    # reverted to free, but trial remains used and not upgradable
    s = await free_client.get("/admin/status/free-user", headers=API)
    body = s.json()
    assert body["tier"] == "free"
    assert body["premium_used"] is True
    assert body["can_upgrade"] is False

    # and a fresh upgrade attempt is still blocked
    r = await free_client.post("/admin/upgrade", headers=API)
    assert r.status_code == 409
