"""Application configuration loaded from environment variables."""

from functools import lru_cache
from pathlib import Path
from typing import List

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parent.parent.parent
ROOT_DIR = BACKEND_DIR.parent


class Settings(BaseSettings):
    """Typed application settings sourced from environment or .env files."""

    model_config = SettingsConfigDict(
        env_file=(BACKEND_DIR / ".env", ROOT_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    app_name: str = "NeuroLens AI"
    app_version: str = "0.1.0"
    app_env: str = "development"
    debug: bool = True
    api_prefix: str = "/api"

    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    # Database
    database_url: str = Field(
        default="postgresql+psycopg2://neurolens:neurolens_dev_password@localhost:5432/neurolens_db"
    )

    # Storage paths (kept outside public web directories)
    models_dir: str = str(ROOT_DIR / "models")
    uploads_dir: str = str(ROOT_DIR / "uploads")
    max_upload_size_mb: int = 25

    # Auth (prepared for Phase 7)
    jwt_secret_key: str = "change-me-in-local-env"
    jwt_algorithm: str = "HS256"
    jwt_access_token_expire_minutes: int = 60

    # Optional AI provider configuration (never exposed to frontend as secrets)
    yolo_model_path: str = str(ROOT_DIR / "models" / "yolov8n.pt")
    yolo_confidence_threshold: float = 0.25
    llm_provider: str = "none"
    gemini_api_key: str = ""
    openai_api_key: str = ""
    ollama_base_url: str = "http://localhost:11434"
    vision_model_name: str = ""
    chat_model_name: str = ""
    whisper_model_size: str = "base"
    whisper_device: str = "cpu"
    ocr_lang: str = "en"
    ocr_use_gpu: bool = False

    @property
    def cors_origin_list(self) -> List[str]:
        """Parse comma-separated CORS origins into a clean list."""
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def llm_configured(self) -> bool:
        """Return True when an optional LLM provider has usable configuration."""
        provider = self.llm_provider.strip().lower()
        if provider == "gemini":
            return bool(self.gemini_api_key.strip())
        if provider == "openai":
            return bool(self.openai_api_key.strip())
        if provider == "ollama":
            return bool(self.ollama_base_url.strip())
        return False


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Return cached application settings instance."""
    return Settings()
