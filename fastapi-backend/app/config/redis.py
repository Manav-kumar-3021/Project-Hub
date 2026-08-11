from redis import asyncio as aioredis
from app.config.settings import settings
from app.utils.logger import logger

redis_client = None

async def init_redis():
    global redis_client
    try:
        redis_client = aioredis.from_url(
            settings.REDIS_URL, 
            encoding="utf-8", 
            decode_responses=True
        )
        # Test connection
        await redis_client.ping()
        logger.info("Redis Connected successfully in FastAPI.")
    except Exception as e:
        logger.error(f"Redis initialization failed: {str(e)}")
        redis_client = None

async def close_redis():
    global redis_client
    if redis_client:
        await redis_client.close()
        logger.info("Redis connection closed in FastAPI.")

def get_redis():
    global redis_client
    if redis_client is None:
        logger.warning("Redis client requested but uninitialized.")
    return redis_client
