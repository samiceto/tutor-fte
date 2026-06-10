from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.core.config import settings
from app.db.models import Base

engine = create_async_engine(settings.database_url, echo=False)
AsyncSessionLocal = async_sessionmaker(engine, expire_on_commit=False)


async def init_db() -> None:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        # Lightweight migration: add premium columns to pre-existing user tables (SQLite).
        cols = await conn.execute(text("PRAGMA table_info(users)"))
        existing = {row[1] for row in cols}
        if "premium_until" not in existing:
            await conn.execute(text("ALTER TABLE users ADD COLUMN premium_until DATETIME"))
        if "premium_used" not in existing:
            await conn.execute(text("ALTER TABLE users ADD COLUMN premium_used BOOLEAN NOT NULL DEFAULT 0"))


async def get_db():
    async with AsyncSessionLocal() as session:
        yield session
