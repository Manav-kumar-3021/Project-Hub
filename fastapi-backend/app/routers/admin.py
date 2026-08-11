from fastapi import APIRouter, Depends
from pydantic import BaseModel
from app.models.user import User
from app.dependencies.auth import get_current_user
from app.services.admin import AdminService
from app.utils.response import send_success, send_error
from fastapi import HTTPException

router = APIRouter(prefix="/admin", tags=["Admin Panel"])
admin_svc = AdminService()

ADMIN_ROLES = {"Administrator", "Super Administrator", "Moderator"}


def require_admin(current_user: User = Depends(get_current_user)):
    if not any(r in ADMIN_ROLES for r in (current_user.roles or [])):
        raise HTTPException(status_code=403, detail="Forbidden: Admin access required")
    return current_user


class ModerationBody(BaseModel):
    action: str


@router.get("/stats")
async def get_stats(current_user: User = Depends(require_admin)):
    stats = await admin_svc.get_stats()
    return send_success(message="Platform stats retrieved.", data=stats)


@router.patch("/projects/{slug}/moderation")
async def moderate_project(
    slug: str,
    body: ModerationBody,
    current_user: User = Depends(require_admin),
):
    project = await admin_svc.moderate_project(slug, body.action)
    return send_success(
        message=f"Project {body.action.lower()}d successfully.",
        data={"projectId": str(project.id), "slug": project.slug}
    )
