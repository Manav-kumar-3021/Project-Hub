from datetime import datetime, timedelta
from fastapi import HTTPException
from app.models.project import Project
from app.models.roadmap_item import RoadmapItem
from bson import ObjectId


class RoadmapService:
    async def get_roadmap(self, slug: str):
        project = await Project.find_one({"slug": slug, "is_archived": False})
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        items = await RoadmapItem.find({"project": project.id}).sort("start_date").to_list()

        # Seed default timeline items if none exist
        if len(items) == 0:
            default_items = [
                RoadmapItem(
                    project=project.id,
                    title="Requirement Gathering & Architecture Design",
                    start_date=datetime.utcnow() - timedelta(days=5),
                    end_date=datetime.utcnow() + timedelta(days=2),
                    status="Completed"
                ),
                RoadmapItem(
                    project=project.id,
                    title="Database Schema Setup & Beanie Parity",
                    start_date=datetime.utcnow() - timedelta(days=1),
                    end_date=datetime.utcnow() + timedelta(days=4),
                    status="InProgress"
                ),
                RoadmapItem(
                    project=project.id,
                    title="Frontend Dashboard Integration",
                    start_date=datetime.utcnow() + timedelta(days=3),
                    end_date=datetime.utcnow() + timedelta(days=10),
                    status="Todo"
                ),
                RoadmapItem(
                    project=project.id,
                    title="AI Summary Pipeline Integration",
                    start_date=datetime.utcnow() + timedelta(days=7),
                    end_date=datetime.utcnow() + timedelta(days=14),
                    status="Todo"
                )
            ]
            for item in default_items:
                await item.insert()
            return default_items

        return items

    async def create_roadmap_item(self, slug: str, owner_id, data: dict):
        project = await Project.find_one({"slug": slug, "is_archived": False})
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        is_owner = str(project.owner) == str(owner_id)
        is_collab = owner_id in (project.collaborators or [])
        if not is_owner and not is_collab:
            raise HTTPException(status_code=403, detail="Forbidden: Only project team members can modify the roadmap")

        item = RoadmapItem(
            project=project.id,
            title=data["title"],
            start_date=datetime.fromisoformat(data["startDate"].replace("Z", "+00:00")),
            end_date=datetime.fromisoformat(data["endDate"].replace("Z", "+00:00")),
            status=data.get("status", "Todo")
        )
        await item.insert()
        return item

    async def update_roadmap_item(self, slug: str, item_id: str, owner_id, data: dict):
        project = await Project.find_one({"slug": slug, "is_archived": False})
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        is_owner = str(project.owner) == str(owner_id)
        is_collab = owner_id in (project.collaborators or [])
        if not is_owner and not is_collab:
            raise HTTPException(status_code=403, detail="Forbidden: Only project team members can modify the roadmap")

        item = await RoadmapItem.find_one({"_id": ObjectId(item_id), "project": project.id})
        if not item:
            raise HTTPException(status_code=404, detail="Roadmap item not found")

        if "title" in data:
            item.title = data["title"]
        if "startDate" in data:
            item.start_date = datetime.fromisoformat(data["startDate"].replace("Z", "+00:00"))
        if "endDate" in data:
            item.end_date = datetime.fromisoformat(data["endDate"].replace("Z", "+00:00"))
        if "status" in data:
            item.status = data["status"]

        item.updated_at = datetime.utcnow()
        await item.save()
        return item
