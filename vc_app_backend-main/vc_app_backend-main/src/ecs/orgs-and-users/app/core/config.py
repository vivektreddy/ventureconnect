import os
from functools import lru_cache
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    """Application settings using Pydantic for validation and type checking"""
    
    # Database settings
    db_secret_name: str = os.getenv("DB_SECRET_NAME", "")
    
    # AWS settings
    aws_region: str = os.getenv("AWS_REGION", "us-east-1")
    bucket_name: str = os.getenv("BUCKET_NAME", "")
    
    # Supabase settings
    supabase_secret_name: str = os.getenv("SUPABASE_SECRET_NAME", "")
    
    # URL settings
    default_redirect_url: str = os.getenv("DEFAULT_REDIRECT_URL", "https://app.venture-connect.com")
    
    # App settings
    environment: str = os.getenv("ENVIRONMENT", "development")
    
    class Config:
        env_file = ".env"
        case_sensitive = False

@lru_cache()
def get_settings():
    """Get cached settings instance"""
    return Settings() 