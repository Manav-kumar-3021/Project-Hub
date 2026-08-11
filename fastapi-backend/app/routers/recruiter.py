from typing import Optional
from fastapi import APIRouter, Depends, Query
from app.models.user import User
from app.dependencies.auth import get_current_user
from app.services.recruiter import RecruiterService
from app.utils.response import send_success

router = APIRouter(prefix="/recruiter", tags=["Recruiter Intelligence"])
recruiter_svc = RecruiterService()


@router.get("/search")
async def search_developers(
    skills: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    current_user: User = Depends(get_current_user),
):
    result = await recruiter_svc.search_developers(skills=skills, page=page)
    return send_success(message="Developer search results retrieved.", data=result)
