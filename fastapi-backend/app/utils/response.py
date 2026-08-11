from fastapi.responses import JSONResponse
from typing import Any, List, Dict, Optional

def send_success(message: str, data: Any = None, status_code: int = 200) -> JSONResponse:
    if data is None:
        data = {}
    return JSONResponse(
        status_code=status_code,
        content={
            "success": True,
            "message": message,
            "data": data
        }
    )

def send_error(message: str, errors: List[Dict[str, str]] = None, status_code: int = 500) -> JSONResponse:
    if errors is None:
        errors = []
    return JSONResponse(
        status_code=status_code,
        content={
            "success": False,
            "message": message,
            "errors": errors
        }
    )
