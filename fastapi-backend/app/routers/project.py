from typing import Optional
from fastapi import APIRouter, Depends, Query, status
from app.models.user import User
from app.dependencies.auth import get_current_user
from app.schemas.project import (
    ProjectCreateSchema,
    ProjectUpdateSchema,
    MilestoneCreateSchema,
    MilestoneUpdateSchema,
    ProjectUpdateCreateSchema,
)
from app.services.project import ProjectService
from app.utils.response import send_success

router = APIRouter(prefix="/projects", tags=["Projects"])

@router.get("/")
async def list_projects(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    state: Optional[str] = None,
    tag: Optional[str] = None,
    search: Optional[str] = None,
    category: Optional[str] = None,
):
    projects, total = await ProjectService.get_projects(
        page=page, limit=limit, state=state, tag=tag, search=search, category=category
    )
    
    # Serialize project owner
    serialized = []
    for p in projects:
        p_dict = p.model_dump()
        p_dict["id"] = str(p.id)
        if p.owner:
            owner_dict = p.owner.model_dump()
            owner_dict["id"] = str(p.owner.id)
            p_dict["owner"] = owner_dict
        serialized.append(p_dict)

    return send_success(
        message="Projects retrieved successfully.",
        data={
            "projects": serialized,
            "pagination": {
                "page": page,
                "limit": limit,
                "total": total,
                "totalPages": (total + limit - 1) // limit,
            },
        },
    )

@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_project(
    data: ProjectCreateSchema,
    current_user: User = Depends(get_current_user),
):
    project = await ProjectService.create_project(current_user, data)
    p_dict = project.model_dump()
    p_dict["id"] = str(project.id)
    if project.owner:
        owner_dict = project.owner.model_dump()
        owner_dict["id"] = str(project.owner.id)
        p_dict["owner"] = owner_dict

    return send_success(
        message="Project created successfully.",
        data={"project": p_dict},
        status_code=201,
    )

@router.get("/{slug}")
async def get_project_by_slug(slug: str):
    project = await ProjectService.get_project_by_slug(slug)
    p_dict = project.model_dump()
    p_dict["id"] = str(project.id)
    if project.owner:
        owner_dict = project.owner.model_dump()
        owner_dict["id"] = str(project.owner.id)
        p_dict["owner"] = owner_dict

    return send_success(
        message="Project details retrieved.",
        data={"project": p_dict},
    )

@router.put("/{slug}")
async def update_project(
    slug: str,
    data: ProjectUpdateSchema,
    current_user: User = Depends(get_current_user),
):
    project = await ProjectService.update_project(slug, current_user, data)
    p_dict = project.model_dump()
    p_dict["id"] = str(project.id)

    return send_success(
        message="Project updated successfully.",
        data={"project": p_dict},
    )

@router.delete("/{slug}")
async def archive_project(
    slug: str,
    current_user: User = Depends(get_current_user),
):
    result = await ProjectService.archive_project(slug, current_user)
    return send_success(
        message="Project archived successfully.",
        data=result,
    )

@router.post("/{slug}/milestones", status_code=status.HTTP_201_CREATED)
async def add_milestone(
    slug: str,
    data: MilestoneCreateSchema,
    current_user: User = Depends(get_current_user),
):
    project = await ProjectService.add_milestone(slug, current_user, data)
    p_dict = project.model_dump()
    p_dict["id"] = str(project.id)

    return send_success(
        message="Milestone added successfully.",
        data={"project": p_dict},
        status_code=201,
    )

@router.put("/{slug}/milestones/{milestone_id}")
async def update_milestone(
    slug: str,
    milestone_id: str,
    data: MilestoneUpdateSchema,
    current_user: User = Depends(get_current_user),
):
    project = await ProjectService.update_milestone(slug, milestone_id, current_user, data)
    p_dict = project.model_dump()
    p_dict["id"] = str(project.id)

    return send_success(
        message="Milestone updated successfully.",
        data={"project": p_dict},
    )

@router.post("/{slug}/updates", status_code=status.HTTP_201_CREATED)
async def create_project_update(
    slug: str,
    data: ProjectUpdateCreateSchema,
    current_user: User = Depends(get_current_user),
):
    update = await ProjectService.create_project_update(slug, current_user, data)
    u_dict = update.model_dump()
    u_dict["id"] = str(update.id)
    if update.author:
        author_dict = update.author.model_dump()
        author_dict["id"] = str(update.author.id)
        u_dict["author"] = author_dict

    return send_success(
        message="Project update posted successfully.",
        data={"update": u_dict},
        status_code=201,
    )

@router.get("/{slug}/updates")
async def get_project_updates(slug: str):
    updates = await ProjectService.get_project_updates(slug)
    serialized = []
    for u in updates:
        u_dict = u.model_dump()
        u_dict["id"] = str(u.id)
        if u.author:
            author_dict = u.author.model_dump()
            author_dict["id"] = str(u.author.id)
            u_dict["author"] = author_dict
        serialized.append(u_dict)

    return send_success(
        message="Project updates retrieved successfully.",
        data={"updates": serialized},
    )

# === Social Endpoints ===

from app.services.social import SocialService
from app.schemas.social import CommentCreateSchema

@router.post("/{slug}/follow")
async def toggle_follow(slug: str, current_user: User = Depends(get_current_user)):
    result = await SocialService.toggle_follow(slug, current_user)
    return send_success(
        message="Project follow status updated.",
        data=result,
    )

@router.post("/{slug}/bookmark")
async def toggle_bookmark(slug: str, current_user: User = Depends(get_current_user)):
    result = await SocialService.toggle_bookmark(slug, current_user)
    return send_success(
        message="Project bookmark status updated.",
        data=result,
    )

@router.get("/{slug}/comments")
async def get_comments(slug: str):
    comments = await SocialService.get_comments(slug)
    serialized = []
    for c in comments:
        c_dict = c.model_dump()
        c_dict["id"] = str(c.id)
        if c.author:
            author_dict = c.author.model_dump()
            author_dict["id"] = str(c.author.id)
            c_dict["author"] = author_dict
        serialized.append(c_dict)

    return send_success(
        message="Comments retrieved.",
        data={"comments": serialized},
    )

@router.post("/{slug}/comments", status_code=status.HTTP_201_CREATED)
async def add_comment(
    slug: str,
    data: CommentCreateSchema,
    current_user: User = Depends(get_current_user),
):
    comment = await SocialService.add_comment(slug, current_user, data)
    c_dict = comment.model_dump()
    c_dict["id"] = str(comment.id)
    if comment.author:
        author_dict = comment.author.model_dump()
        author_dict["id"] = str(comment.author.id)
        c_dict["author"] = author_dict

    return send_success(
        message="Comment posted.",
        data={"comment": c_dict},
        status_code=201,
    )

