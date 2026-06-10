from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    r2_endpoint_url: str
    r2_access_key_id: str
    r2_secret_access_key: str
    r2_bucket_name: str = "course-companion"

    database_url: str = "sqlite+aiosqlite:///./tutor.db"
    api_key: str = "changeme"
    free_tier_max_chapter_order: int = 5

    openai_api_key: str = ""
    openai_model: str = "gpt-4o-mini"
    admin_user_id: str = "admin-user"
    cors_origins: str = "*"

    # Demo: a self-serve upgrade grants premium for this many minutes, then auto-reverts to free.
    demo_premium_minutes: int = 10


settings = Settings()
