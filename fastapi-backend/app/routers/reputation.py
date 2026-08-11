from fastapi import APIRouter
from app.models.user import User
from app.services.reputation import ReputationService
from app.utils.response import send_success, send_error

router = APIRouter(prefix="/users/{username}/reputation", tags=["Reputation"])
rep_svc = ReputationService()


@router.get("/")
async def get_reputation(username: str):
    data = await rep_svc.get_reputation(username)
    if not data:
        return send_error(message="User not found.", errors=[], status_code=404)
    return send_success(message="Reputation stats retrieved.", data=data)
