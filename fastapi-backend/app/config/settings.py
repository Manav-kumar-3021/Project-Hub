import os
from typing import Optional
from pydantic import Field, EmailStr
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    UVICORN_PORT: int = Field(default=8000)
    ENVIRONMENT: str = Field(default="development")
    
    # DB & Redis
    MONGO_URI: str
    REDIS_URL: str
    
    # JWT
    JWT_SECRET: str
    JWT_REFRESH_SECRET: str
    JWT_EXPIRES_IN: str = Field(default="15m")
    JWT_REFRESH_EXPIRES_IN: str = Field(default="7d")
    
    # OAuth
    GOOGLE_CLIENT_ID: Optional[str] = None
    GOOGLE_CLIENT_SECRET: Optional[str] = None
    
    # AI (Gemini)
    GEMINI_API_KEY: str
    
    # Cloudinary
    CLOUDINARY_CLOUD_NAME: str
    CLOUDINARY_API_KEY: str
    CLOUDINARY_API_SECRET: str
    
    # Email
    SMTP_HOST: str
    SMTP_PORT: int = Field(default=587)
    SMTP_USER: str
    SMTP_PASS: str
    
    # URLs
    CLIENT_URL: str
    FASTAPI_SERVER_URL: str
    
    model_config = SettingsConfigDict(
        env_file=os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), ".env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()
export_settings = settings
