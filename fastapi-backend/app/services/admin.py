from fastapi import HTTPException
from app.models.user import User
from app.models.project import Project
from app.models.project_update import ProjectUpdate


ALLOWED_ACTIONS = ["Flag", "Archive", "Restore"]


class AdminService:
    async def get_stats(self):
        total_users = await User.find({"deleted": False}).count()
        total_projects = await Project.find({"is_archived": False}).count()
        total_updates = await ProjectUpdate.find_all().count()
        flagged_projects = await Project.find({"is_flagged": True}).count()

        return {
            "totalUsers": total_users,
            "totalProjects": total_projects,
            "activeTimelines": total_updates,
            "flaggedProjects": flagged_projects,
        }

    async def moderate_project(self, slug: str, action: str):
        if action not in ALLOWED_ACTIONS:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid action. Allowed: {', '.join(ALLOWED_ACTIONS)}"
            )

        project = await Project.find_one({"slug": slug})
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        if action == "Archive":
            project.is_archived = True
            project.is_flagged = False
        elif action == "Flag":
            project.is_flagged = True
        elif action == "Restore":
            project.is_archived = False
            project.is_flagged = False

        await project.save()
        return project
