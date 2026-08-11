from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
import jwt

from app.config.settings import settings
from app.config.database import init_db, close_db
from app.config.redis import init_redis, close_redis
from app.config.cloudinary import init_cloudinary
from app.utils.logger import setup_logger, logger
from app.middleware.error_handler import (
    ApplicationException,
    app_exception_handler,
    validation_exception_handler,
    general_exception_handler,
)
from app.utils.response import send_error

# Routers
from app.routers.auth import router as auth_router
from app.routers.health import router as health_router
from app.routers.project import router as project_router
from app.routers.notification import router as notification_router
from app.routers.user import user_router, collab_router, search_router as search_api_router
from app.routers.ai import ai_router, analytics_router
from app.routers.github import router as github_router
from app.routers.roadmap import router as roadmap_router
from app.routers.reputation import router as reputation_router
from app.routers.recruiter import router as recruiter_router
from app.routers.admin import router as admin_router

# Setup logger first
setup_logger()

# Rate limiter
limiter = Limiter(key_func=get_remote_address, default_limits=["100/15minutes"])

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Starting ProjectHub FastAPI Backend...")
    await init_db()
    await init_redis()
    init_cloudinary()
    logger.info(f"FastAPI backend running in {settings.ENVIRONMENT} mode on port {settings.UVICORN_PORT}")
    yield
    # Shutdown
    logger.info("Shutting down ProjectHub FastAPI Backend...")
    await close_db()
    await close_redis()
    logger.info("FastAPI backend shutdown complete.")

app = FastAPI(
    title="ProjectHub API (FastAPI Backup)",
    description="Backup/failover backend for ProjectHub, implementing the identical API contract as the Express primary.",
    version="1.0.0",
    docs_url="/docs" if settings.ENVIRONMENT == "development" else None,
    redoc_url="/redoc" if settings.ENVIRONMENT == "development" else None,
    lifespan=lifespan,
)

# Middleware
app.state.limiter = limiter

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.CLIENT_URL],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)

# Exception Handlers
app.add_exception_handler(ApplicationException, app_exception_handler)
app.add_exception_handler(RequestValidationError, validation_exception_handler)
app.add_exception_handler(RateLimitExceeded, lambda req, exc: send_error(
    message="Too many requests from this IP. Please try again later.",
    errors=[{"message": "Rate limit exceeded."}],
    status_code=429
))
app.add_exception_handler(Exception, general_exception_handler)

# Register Routers (all under /api/v1)
app.include_router(auth_router, prefix="/api/v1")
app.include_router(health_router, prefix="/api/v1")
app.include_router(project_router, prefix="/api/v1")
app.include_router(collab_router, prefix="/api/v1")
app.include_router(notification_router, prefix="/api/v1")
app.include_router(user_router, prefix="/api/v1")
app.include_router(search_api_router, prefix="/api/v1")
app.include_router(ai_router, prefix="/api/v1")
app.include_router(analytics_router, prefix="/api/v1")
app.include_router(github_router, prefix="/api/v1")
app.include_router(roadmap_router, prefix="/api/v1")
app.include_router(reputation_router, prefix="/api/v1")
app.include_router(recruiter_router, prefix="/api/v1")
app.include_router(admin_router, prefix="/api/v1")

# Catch-all for unhandled routes
@app.api_route("/{path_name:path}", methods=["GET", "POST", "PUT", "DELETE", "PATCH"])
async def catch_all(request: Request, path_name: str):
    return send_error(
        message=f"Can't find /{path_name} on this server!",
        errors=[{"message": "Route not found."}],
        status_code=404
    )
