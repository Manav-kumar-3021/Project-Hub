import cloudinary
from app.config.settings import settings
from app.utils.logger import logger

def init_cloudinary():
    try:
        cloudinary.config(
            cloud_name=settings.CLOUDINARY_CLOUD_NAME,
            api_key=settings.CLOUDINARY_API_KEY,
            api_secret=settings.CLOUDINARY_API_SECRET,
            secure=True
        )
        logger.info("Cloudinary configured successfully in FastAPI.")
    except Exception as e:
        logger.error(f"Cloudinary configuration failed in FastAPI: {str(e)}")
