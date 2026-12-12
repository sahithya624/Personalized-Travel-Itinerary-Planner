"""Application configuration and settings."""

from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict
from functools import lru_cache


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=Path(__file__).resolve().parents[1] / ".env",
        case_sensitive=False,
        extra="ignore",
    )

    # Local SQLite is the default; Supabase settings stay optional for a later switch.
    database_path: str = "data/travel_planner.db"
    supabase_url: str | None = None
    supabase_key: str | None = None
    supabase_service_role_key: str | None = None

    # JWT
    secret_key: str = "local-development-secret-change-before-deployment"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30

    # AI Model
    ai_provider: str = "mock"  # mock, groq, huggingface, ollama
    groq_api_key: str | None = None
    huggingface_api_key: str | None = None
    ollama_base_url: str = "http://localhost:11434"

    # Server
    debug: bool = True
    environment: str = "development"
    backend_url: str = "http://localhost:8000"
    frontend_url: str = "http://localhost:5173"

    # Redis
    redis_url: str | None = None

    # Logging
    log_level: str = "INFO"

@lru_cache()
def get_settings() -> Settings:
    """Get cached application settings."""
    return Settings()
