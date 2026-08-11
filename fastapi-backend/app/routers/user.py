from fastapi import APIRouter, Depends, Query
from app.models.user import User
from app.dependencies.auth import get_current_user
from app.schemas.user import ProfileUpdateSchema, InviteCollaboratorSchema, ProcessCollaborationSchema
from app.services.user import UserService, CollaborationService, SearchService
from app.utils.response import send_success

user_router = APIRouter(prefix="/users", tags=["Users"])
collab_router = APIRouter(prefix="/projects", tags=["Collaboration"])
search_router = APIRouter(prefix="/search", tags=["Search"])

user_svc = UserService()
collab_svc = CollaborationService()
search_svc = SearchService()


# ── User Profile endpoints ──────────────────────────────────────────────────

@user_router.get("/{username}")
async def get_user_profile(username: str):
    user, projects = await user_svc.get_profile_by_username(username)

    u_dict = user.model_dump()
    u_dict["id"] = str(user.id)
    u_dict.pop("password", None)

    serialized_projects = []
    for p in projects:
        p_dict = p.model_dump()
        p_dict["id"] = str(p.id)
        serialized_projects.append(p_dict)

    return send_success(
        message="User profile retrieved.",
        data={"user": u_dict, "projects": serialized_projects},
    )


@user_router.put("/me")
async def update_profile(
    data: ProfileUpdateSchema,
    current_user: User = Depends(get_current_user),
):
    user = await user_svc.update_profile(current_user.id, data.model_dump(exclude_none=True))
    u_dict = user.model_dump()
    u_dict["id"] = str(user.id)
    u_dict.pop("password", None)

    return send_success(
        message="Profile updated successfully.",
        data={"user": u_dict},
    )


# ── Collaboration endpoints ─────────────────────────────────────────────────

@collab_router.post("/{slug}/collaborators/invite")
async def invite_collaborator(
    slug: str,
    data: InviteCollaboratorSchema,
    current_user: User = Depends(get_current_user),
):
    result = await collab_svc.invite_collaborator(slug, current_user.id, data.username)
    r_dict = result.model_dump()
    r_dict["id"] = str(result.id)

    return send_success(message="Invitation sent successfully.", data={"request": r_dict})


@collab_router.post("/{slug}/collaborators/join")
async def join_project(
    slug: str,
    current_user: User = Depends(get_current_user),
):
    result = await collab_svc.request_to_join(slug, current_user.id)
    r_dict = result.model_dump()
    r_dict["id"] = str(result.id)

    return send_success(message="Collaboration request sent.", data={"request": r_dict})


@collab_router.patch("/{slug}/collaborators/{request_id}/status")
async def process_collab_request(
    slug: str,
    request_id: str,
    data: ProcessCollaborationSchema,
    current_user: User = Depends(get_current_user),
):
    result = await collab_svc.process_request(slug, request_id, current_user.id, data.status)
    r_dict = result.model_dump()
    r_dict["id"] = str(result.id)

    return send_success(
        message=f"Collaboration request {data.status.lower()}.",
        data={"request": r_dict},
    )


# ── Search endpoint ─────────────────────────────────────────────────────────

@search_router.get("/")
async def global_search(q: str = Query(..., min_length=2)):
    projects, users = await search_svc.global_search(q)

    serialized_projects = []
    for p in projects:
        p_dict = p.model_dump()
        p_dict["id"] = str(p.id)
        serialized_projects.append(p_dict)

    serialized_users = []
    for u in users:
        u_dict = u.model_dump()
        u_dict["id"] = str(u.id)
        u_dict.pop("password", None)
        serialized_users.append(u_dict)

    return send_success(
        message="Search results retrieved.",
        data={"projects": serialized_projects, "users": serialized_users},
    )
