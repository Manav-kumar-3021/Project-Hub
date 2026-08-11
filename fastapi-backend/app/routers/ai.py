from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import Optional
from app.models.user import User
from app.models.project import Project
from app.models.comment import Comment
from app.models.follow import Follow
from app.models.bookmark import Bookmark
from app.models.project_update import ProjectUpdate
from app.dependencies.auth import get_current_user
from app.services.ai import AIService
from app.utils.response import send_success
from fastapi import HTTPException

ai_router = APIRouter(prefix="/ai", tags=["AI"])
analytics_router = APIRouter(prefix="/analytics", tags=["Analytics"])

ai_svc = AIService()


# ── Pydantic Schemas ─────────────────────────────────────────────────────────

class MentorRequest(BaseModel):
    question: str
    projectSlug: Optional[str] = None


class StackRequest(BaseModel):
    description: str
    category: str


# ── AI Endpoints ─────────────────────────────────────────────────────────────

@ai_router.post("/summarize/{slug}")
async def summarize_project(
    slug: str,
    current_user: User = Depends(get_current_user),
):
    project = await Project.find_one({"slug": slug, "is_archived": False})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    summary = await ai_svc.generate_project_summary(project)
    return send_success(message="AI summary generated successfully.", data={"summary": summary, "cached": False})


@ai_router.post("/analyze/{slug}")
async def analyze_architecture(
    slug: str,
    current_user: User = Depends(get_current_user),
):
    project = await Project.find_one({"slug": slug, "is_archived": False})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    analysis = await ai_svc.analyze_architecture(project)
    return send_success(message="Architecture analysis complete.", data={"analysis": analysis})


@ai_router.post("/mentor")
async def mentor_chat(
    body: MentorRequest,
    current_user: User = Depends(get_current_user),
):
    if not body.question.strip():
        raise HTTPException(status_code=400, detail="Question is required")

    project_context = None
    if body.projectSlug:
        project_context = await Project.find_one({"slug": body.projectSlug, "is_archived": False})

    answer = await ai_svc.mentor_answer(body.question.strip(), project_context)
    return send_success(message="Mentor response generated.", data={"answer": answer})


@ai_router.post("/recommend-stack")
async def recommend_stack(
    body: StackRequest,
    current_user: User = Depends(get_current_user),
):
    if not body.description.strip() or not body.category.strip():
        raise HTTPException(status_code=400, detail="description and category are required")

    recommendation = await ai_svc.recommend_stack(body.description.strip(), body.category.strip())
    return send_success(message="Stack recommendation generated.", data={"recommendation": recommendation})


# ── Analytics Endpoints ───────────────────────────────────────────────────────

@analytics_router.get("/projects/{slug}")
async def get_project_analytics(
    slug: str,
    current_user: User = Depends(get_current_user),
):
    project = await Project.find_one({"slug": slug, "is_archived": False})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    is_owner = str(project.owner) == str(current_user.id)

    followers = await Follow.find({"project": project.id}).count()
    bookmarks = await Bookmark.find({"project": project.id}).count()
    comments = await Comment.find({"project": project.id}).count()
    updates = await ProjectUpdate.find({"project": project.id}).count()

    milestones = project.milestones or []
    milestones_completed = sum(1 for m in milestones if m.get("status") == "completed")

    data = {
        "projectId": str(project.id),
        "slug": project.slug,
        "title": project.title,
        "state": project.state,
        "views": getattr(project, "view_count", 0),
        "followers": followers,
        "bookmarks": bookmarks,
        "comments": comments,
        "updatesCount": updates,
        "milestonesTotal": len(milestones),
        "milestonesCompleted": milestones_completed,
        "collaboratorsCount": len(project.collaborators or []),
        "isOwner": is_owner,
    }

    return send_success(message="Analytics retrieved successfully.", data=data)
