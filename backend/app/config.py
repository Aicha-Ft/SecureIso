from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parents[1]  # dossier backend/


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=BASE_DIR / ".env", extra="ignore")

    app_name: str = "SecureISO AI API"
    api_prefix: str = "/api/v1"
    database_url: str = "postgresql+psycopg://secureiso:secureiso@localhost:5432/secureiso"
    secret_key: str = "change-me-in-production-use-a-long-random-secret"
    access_token_expire_minutes: int = 60 * 24
    storage_dir: str = "storage/documents"
    max_upload_mb: int = 20
    seed_demo: bool = True
    use_mock_ai: bool = True
    mock_ai_delay: float = 1.5
    cors_origins: str = "*"


@lru_cache
def get_settings() -> Settings:
    return Settings()
