import os
from dataclasses import dataclass

@dataclass(frozen=True)
class Settings:
    app_env: str = os.getenv("APP_ENV", "development")
    database_url: str = os.getenv("DATABASE_URL", "sqlite:///./custom_shirt_studio.db")
    jwt_secret: str = os.getenv("JWT_SECRET", "dev-only-change-before-production")
    admin_username: str = os.getenv("ADMIN_USERNAME", "owner")
    admin_password: str = os.getenv("ADMIN_PASSWORD", "owner-dev-change-me")
    cors_origins: str = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
    upload_dir: str = os.getenv("UPLOAD_DIR", "./uploads")

settings = Settings()
