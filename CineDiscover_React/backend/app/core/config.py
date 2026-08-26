from pathlib import Path
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent.parent.parent
ROOT_DIR = BASE_DIR.parent


class Settings(BaseSettings):
    """Application configuration settings loaded from environment variables."""

    # TMDB Settings
    TMDB_API_KEY: str = ""
    TMDB_BASE_URL: str = "https://api.themoviedb.org/3"
    TMDB_IMAGE_BASE_URL: str = "https://image.tmdb.org/t/p/w500"
    TMDB_TIMEOUT_SECONDS: float = 8.0

    # Server Settings
    HOST: str = "127.0.0.1"
    PORT: int = 8000
    DEBUG: bool = False
    ALLOWED_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"

    model_config = SettingsConfigDict(
        env_file=(
            str(BASE_DIR / ".env"),
            str(ROOT_DIR / ".env"),
            ".env"
        ),
        env_file_encoding="utf-8",
        extra="ignore"
    )

    @property
    def is_tmdb_configured(self) -> bool:
        """Check whether a valid non-placeholder TMDB API key is configured."""
        key = (self.TMDB_API_KEY or "").strip()
        if not key:
            return False
        if key.lower() in ("your_tmdb_api_key_here", "your_api_key_here", "your_tmdb_api_key", "none", "null", "test"):
            return False
        return len(key) >= 10

    @property
    def cors_origins(self) -> List[str]:
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",") if origin.strip()]


settings = Settings()

