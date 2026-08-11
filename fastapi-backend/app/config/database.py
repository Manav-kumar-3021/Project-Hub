from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from app.config.settings import settings
from app.utils.logger import logger

# Monkeypatch AsyncIOMotorClient to prevent Beanie 2.1.0 crash on newer Motor/PyMongo versions
AsyncIOMotorClient.append_metadata = lambda *args, **kwargs: None


# Import all models to register with Beanie
from app.models.user import User
from app.models.refresh_token import RefreshToken
from app.models.email_verification_token import EmailVerificationToken
from app.models.password_reset_token import PasswordResetToken
from app.models.project import Project
from app.models.project_update import ProjectUpdate
from app.models.comment import Comment
from app.models.bookmark import Bookmark
from app.models.follow import Follow
from app.models.notification import Notification
from app.models.collaboration_request import CollaborationRequest
from app.models.github_repo import GithubRepo
from app.models.roadmap_item import RoadmapItem

# Import routers
from app.routers.auth import router as auth_router
from app.routers.health import router as health_router
from app.routers.project import router as project_router
from app.routers.notification import router as notification_router
from app.routers.user import user_router, collab_router, search_router as search_api_router

db_client: AsyncIOMotorClient = None

async def init_db():
    global db_client
    try:
        db_client = AsyncIOMotorClient(settings.MONGO_URI)
        db_name = settings.MONGO_URI.split("/")[-1].split("?")[0]
        if not db_name:
            db_name = "projecthub"
            
        await init_beanie(
            database=db_client[db_name],
            document_models=[
                User,
                RefreshToken,
                EmailVerificationToken,
                PasswordResetToken,
                Project,
                ProjectUpdate,
                Comment,
                Bookmark,
                Follow,
                Notification,
                CollaborationRequest,
                GithubRepo,
                RoadmapItem,
            ]
        )
        logger.info(f"Database initialized and Beanie ODM mapped to: {db_name}")
    except Exception as e:
        logger.error(f"Critical Database initialization failed: {str(e)}")
        raise e

async def close_db():
    global db_client
    if db_client:
        db_client.close()
        logger.info("Database client connection closed.")
