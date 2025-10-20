import logging
import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Depends, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
import uvicorn

from routers import organizations, users
from core.database import get_db_session
from core.config import get_settings
#from middleware import RequestLogStreamMiddleware, CorrelationLoggingMiddleware

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

settings = get_settings()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Starting Venture Connect Organizations API")
    
    # Debug: Print all environment variables
    logger.info("=== ENVIRONMENT VARIABLES DEBUG ===")
    for key, value in sorted(os.environ.items()):
        # Mask sensitive values for security
        if any(sensitive in key.lower() for sensitive in ['password', 'secret', 'key', 'token']):
            masked_value = '*' * min(len(value), 8) if value else 'NOT_SET'
            logger.info(f"{key}={masked_value}")
        else:
            logger.info(f"{key}={value}")
    logger.info("=== END ENVIRONMENT VARIABLES DEBUG ===")
    
    # Debug: Print loaded settings
    logger.info("=== LOADED SETTINGS DEBUG ===")
    settings_dict = settings.model_dump()
    for key, value in sorted(settings_dict.items()):
        # Mask sensitive values for security
        if any(sensitive in key.lower() for sensitive in ['password', 'secret', 'key', 'token']):
            masked_value = '*' * min(len(str(value)), 8) if value else 'NOT_SET'
            logger.info(f"{key}={masked_value}")
        else:
            logger.info(f"{key}={value}")
    logger.info("=== END LOADED SETTINGS DEBUG ===")
    
    # Debug CORS origins
    if settings.environment == "development":
        debug_origins = ["*"]
    elif settings.environment == "staging":
        debug_origins = [
            "http://app.stage.venture-connect.com"
        ]
    else:
        debug_origins = [
            "https://app.venture-connect.com"
        ]
    
    logger.info(f"=== CORS CONFIGURATION ===")
    logger.info(f"Environment: {settings.environment}")
    logger.info(f"Allowed Origins: {debug_origins}")
    logger.info("=== END CORS CONFIGURATION ===")
    
    yield
    # Shutdown
    logger.info("Shutting down Venture Connect Organizations API")

app = FastAPI(
    title="Venture Connect Organizations API",
    description="API for managing organizations and user operations",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration
allowed_origins = []

if settings.environment == "development":
    # For development, allow all origins
    allowed_origins = ["*"]
elif settings.environment == "staging":
    # Staging: allow the staging app domains over HTTP and HTTPS
    allowed_origins = [
        "http://app.stage.venture-connector.com"
    ]
else:
    # Production origins only
    allowed_origins = [
        "https://app.venture-connector.com"
    ]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["*"],
)

# Add correlation-based request tracking (RECOMMENDED)
# app.add_middleware(
#     CorrelationLoggingMiddleware,
#     tracked_endpoints=[
#         "/api/v1/organizations/signup",
#         "/api/v1/users/invite"
#     ],
#     log_request_body=True,
#     log_response_body=False
# )

# Add request-specific logging middleware (optional - can be expensive)
# Uncomment to enable dedicated log streams per request
# app.add_middleware(
#     RequestLogStreamMiddleware,
#     log_group_name="/aws/ecs/venture-connect-requests",
#     tracked_endpoints=[
#         "/api/v1/organizations/signup",
#         "/api/v1/users/invite"
#     ]
# )

# Include routers
app.include_router(organizations.router, prefix="/api/v1/organizations", tags=["organizations"])
app.include_router(users.router, prefix="/api/v1/users", tags=["users"])

@app.get("/health")
async def health_check():
    """Health check endpoint for load balancer"""
    return {"status": "healthy", "service": "venture-connect-organizations"}

@app.get("/")
async def root():
    """Root endpoint"""
    return {"message": "Venture Connect Organizations API", "version": "1.0.0"}

# OPTIONS requests are automatically handled by CORSMiddleware

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=int(os.getenv("PORT", 8000)),
        reload=os.getenv("ENVIRONMENT") == "development"
    ) 