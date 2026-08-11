import time
from datetime import datetime
from fastapi import APIRouter
from app.utils.response import send_success

router = APIRouter(prefix="/health", tags=["Health"])

_start_time = time.time()

@router.get("")
async def health_check():
    return send_success(
        message="Service is healthy.",
        data={
            "service": "fastapi",
            "status": "ok",
            "uptime": round(time.time() - _start_time, 2),
            "timestamp": datetime.utcnow().isoformat() + "Z"
        }
    )
