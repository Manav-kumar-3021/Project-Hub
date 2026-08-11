import logging
import sys
from app.config.settings import settings

def setup_logger():
    # Setup base standard logger configuration
    log_formatter = logging.Formatter(
        "[%(asctime)s] [%(levelname)s]: %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S"
    )
    
    root_logger = logging.getLogger()
    root_logger.setLevel(logging.DEBUG if settings.ENVIRONMENT == "development" else logging.INFO)
    
    # Console Handler
    console_handler = logging.StreamHandler(sys.stdout)
    console_handler.setFormatter(log_formatter)
    root_logger.addHandler(console_handler)
    
    # File Handlers for Production
    if settings.ENVIRONMENT == "production":
        import os
        os.makedirs("logs", exist_ok=True)
        
        error_handler = logging.FileHandler("logs/error.log")
        error_handler.setLevel(logging.ERROR)
        error_handler.setFormatter(log_formatter)
        root_logger.addHandler(error_handler)
        
        combined_handler = logging.FileHandler("logs/combined.log")
        combined_handler.setLevel(logging.INFO)
        combined_handler.setFormatter(log_formatter)
        root_logger.addHandler(combined_handler)

    logging.info("FastAPI structured logger initialized.")

logger = logging.getLogger("projecthub")
