import pytest

from app.db.models import HybridUsage, User


async def _seed_usage(test_db, user_id: str, count: int = 3):
    engine, TestSession = test_db
    async with TestSession() as db:
        for i in range(count):
            db.add(HybridUsage(
                user_id=user_id,
                feature="assessments",
                prompt_tokens=100 + i * 10,
                completion_tokens=50 + i * 5,
                estimated_cost_usd=0.00005 * (i + 1),
            ))
        await db.commit()


async def test_self_access_returns_own_records(premium_client, test_db):
    await _seed_usage(test_db, "premium-user", 3)

    r = await premium_client.get("/premium/usage/premium-user")

    assert r.status_code == 200
    body = r.json()
    assert len(body["records"]) == 3
    assert abs(body["total_cost_usd"] - sum(r["estimated_cost_usd"] for r in body["records"])) < 1e-9
    assert body["user_id"] == "premium-user"


async def test_admin_access_another_users_records(admin_client, test_db):
    await _seed_usage(test_db, "premium-user", 2)

    r = await admin_client.get("/premium/usage/premium-user")

    assert r.status_code == 200
    assert len(r.json()["records"]) >= 2


async def test_non_admin_cannot_access_other_user_records(premium_client, test_db):
    await _seed_usage(test_db, "free-user", 2)

    r = await premium_client.get("/premium/usage/free-user")

    assert r.status_code == 403


async def test_user_with_no_calls_returns_empty(premium_client):
    r = await premium_client.get("/premium/usage/premium-user")

    assert r.status_code == 200
    body = r.json()
    assert body["total_cost_usd"] == 0.0
    assert body["records"] == []


async def test_nonexistent_user_returns_404(admin_client):
    r = await admin_client.get("/premium/usage/ghost-user-does-not-exist")
    assert r.status_code == 404
