from fastapi import Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from app.utils.response import send_error
from app.utils.logger import logger
import jwt

class ApplicationException(Exception):
    def __init__(self, message: str, status_code: int = 500, errors: list = None):
        self.message = message
        self.status_code = status_code
        self.errors = errors or [{"message": message}]
        super().__init__(message)

async def app_exception_handler(request: Request, exc: ApplicationException):
    return send_error(
        message=exc.message,
        errors=exc.errors,
        status_code=exc.status_code
    )

async def validation_exception_handler(request: Request, exc: RequestValidationError):
    errors = []
    for error in exc.errors():
        loc = ".".join(str(l) for l in error.get("loc", [])[1:])
        errors.append({
            "field": loc or "body",
            "message": error.get("msg", "Invalid value")
        })
    return send_error(
        message="Validation failed.",
        errors=errors,
        status_code=status.HTTP_400_BAD_REQUEST
    )

async def jwt_exception_handler(request: Request, exc: jwt.InvalidTokenError):
    message = "Invalid authentication token."
    if isinstance(exc, jwt.ExpiredSignatureError):
        message = "Authentication token expired."
    return send_error(
        message=message,
        errors=[{"message": str(exc)}],
        status_code=status.HTTP_401_UNAUTHORIZED
    )

async def general_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled server error: {str(exc)}")
    import traceback
    logger.error(traceback.format_exc())
    return send_error(
        message="An internal server error occurred.",
        errors=[{"message": str(exc)}],
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR
    )
