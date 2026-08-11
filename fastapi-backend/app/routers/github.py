from fastapi import APIRouter, Depends
from app.models.user import User
from app.dependencies.auth import get_current_user
from app.services.github import GithubService
from app.utils.response import send_success

router = APIRouter(prefix="/projects/{slug}/github", tags=["GitHub Integration"])
github_svc = GithubService()


@router.post("/sync")
async def sync_github(slug: str, current_user: User = Depends(get_current_user)):
    github_repo = await github_svc.sync_repo(slug)
    
    # Serialize ObjectId
    r_dict = github_repo.model_dump()
    r_dict["id"] = str(github_repo.id)
    r_dict["project"] = str(github_repo.project)
    r_dict["lastSyncedAt"] = github_repo.last_synced_at.isoformat()

    return send_success(
        message="GitHub repository details synced successfully.",
        data={"stats": r_dict}
    )


@router.get("/stats")
async def get_github_stats(slug: str, current_user: User = Depends(get_current_user)):
    github_repo = await github_svc.get_repo_stats(slug)
    
    r_dict = None
    if github_repo:
        r_dict = github_repo.model_dump()
        r_dict["id"] = str(github_repo.id)
        r_dict["project"] = str(github_repo.project)
        r_dict["lastSyncedAt"] = github_repo.last_synced_at.isoformat()

    return send_success(
        message="GitHub stats retrieved.",
        data={"stats": r_dict}
    )
