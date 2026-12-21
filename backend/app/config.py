import os
from pathlib import Path
from typing import Optional

BASE_DIR = Path(__file__).resolve().parent.parent
# Vercel serverless filesystem is read-only except /tmp; use /tmp for SQLite fallback on Vercel
if os.getenv("VERCEL"):
    DEFAULT_DB_PATH = "/tmp/citizen_assistant.db"
else:
    DEFAULT_DB_PATH = (BASE_DIR / "citizen_assistant.db").as_posix()

# Load backend/.env if python-dotenv is available (real env vars take precedence)
try:
    from dotenv import load_dotenv
    env_file = BASE_DIR / ".env"
    if env_file.exists():
        load_dotenv(dotenv_path=env_file, override=False)
except Exception:
    pass


class Settings:
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
    PROJECT_NAME: str = "AI Ramanathapuram Citizen Assistant"
    PROJECT_NAME_TA: str = "ராமநாதபுரம் AI குடிமக்கள் உதவியாளர்"
    VERSION: str = "1.0.0"
    API_V1_PREFIX: str = "/api"

    # Database - resolves to backend/citizen_assistant.db reliably
    DATABASE_URL: str = os.getenv("DATABASE_URL") or f"sqlite:///{DEFAULT_DB_PATH}"

    # JWT Authentication
    SECRET_KEY: str = os.getenv("SECRET_KEY") or "ramanathapuram-citizen-assistant-super-secure-key-2026"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days

    # Multi-Provider AI Engine (auto | groq | openrouter | openai | ollama | gemini | none)
    LLM_PROVIDER: str = os.getenv("LLM_PROVIDER", "auto").strip().lower()
    LLM_TIMEOUT_SECONDS: int = int(os.getenv("LLM_TIMEOUT_SECONDS", "15") or "15")

    # 1. Groq (recommended fast free-tier cloud LLM)
    GROQ_API_KEY: Optional[str] = os.getenv("GROQ_API_KEY", "").strip()
    GROQ_MODEL: str = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile").strip()

    # 2. OpenRouter (free & paid models via single key)
    OPENROUTER_API_KEY: Optional[str] = os.getenv("OPENROUTER_API_KEY", "").strip()
    OPENROUTER_MODEL: str = os.getenv("OPENROUTER_MODEL", "meta-llama/llama-3.3-70b-instruct:free").strip()

    # 3. OpenAI or any OpenAI-compatible server
    OPENAI_API_KEY: Optional[str] = os.getenv("OPENAI_API_KEY", "").strip()
    OPENAI_BASE_URL: str = os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1").strip()
    OPENAI_MODEL: str = os.getenv("OPENAI_MODEL", "gpt-4o-mini").strip()

    # 4. Self-hosted Ollama (100% free, no API key required!)
    OLLAMA_BASE_URL: Optional[str] = os.getenv("OLLAMA_BASE_URL", "").strip()
    OLLAMA_MODEL: str = os.getenv("OLLAMA_MODEL", "qwen2.5:7b").strip()

    # 5. Google Gemini (optional)
    GEMINI_API_KEY: Optional[str] = os.getenv("GEMINI_API_KEY", "").strip()
    DEFAULT_LLM_MODEL: str = os.getenv("DEFAULT_LLM_MODEL", "gemini-2.5-flash").strip()

    # Firebase Cloud Messaging (Admin SDK service account JSON path)
    FIREBASE_CREDENTIALS_PATH: Optional[str] = os.getenv("FIREBASE_CREDENTIALS_PATH", "").strip()

    # Official Live CAP v1.2 XML / JSON Disaster Alert Feed
    LIVE_CAP_FEED_URL: Optional[str] = os.getenv("LIVE_CAP_FEED_URL", "").strip()
    LIVE_CAP_FEED_TIMEOUT_SECONDS: int = int(os.getenv("LIVE_CAP_FEED_TIMEOUT_SECONDS", "10") or "10")

    # CORS
    CORS_ORIGINS: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5175",
        "http://127.0.0.1:5175",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "*"
    ]


settings = Settings()
