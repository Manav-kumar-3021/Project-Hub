from fastapi import HTTPException
from app.models.user import User
from app.models.project import Project
from app.models.collaboration_request import CollaborationRequest
from app.models.notification import Notification
from bson import ObjectId


class CollaborationService:
    async def invite_collaborator(self, slug: str, owner_id, target_username: str):
        project = await Project.find_one({"slug": slug, "is_archived": False})
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        if str(project.owner) != str(owner_id):
            raise HTTPException(status_code=403, detail="Forbidden: You do not own this project")

        target_user = await User.find_one({"username": target_username})
        if not target_user:
            raise HTTPException(status_code=404, detail="Target user not found")

        if str(target_user.id) == str(owner_id):
            raise HTTPException(status_code=400, detail="You cannot invite yourself")

        # Check existing
        existing = await CollaborationRequest.find_one({
            "project": project.id,
            "sender": owner_id,
            "receiver": target_user.id,
            "type": "INVITE",
        })
        if existing:
            existing.status = "Pending"
            await existing.save()
            return existing

        invite = CollaborationRequest(
            project=project.id,
            sender=owner_id,
            receiver=target_user.id,
            type="INVITE",
        )
        await invite.insert()

        # Send notification
        await Notification(
            recipient=target_user.id,
            sender=owner_id,
            type="COLLABORATION_INVITE",
            title="Project Collaboration Invitation",
            message=f'You have been invited to collaborate on "{project.title}"',
            link="/dashboard?tab=collabs",
        ).insert()

        return invite

    async def request_to_join(self, slug: str, sender_id):
        project = await Project.find_one({"slug": slug, "is_archived": False})
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        if str(project.owner) == str(sender_id):
            raise HTTPException(status_code=400, detail="You are the owner of this project")

        existing = await CollaborationRequest.find_one({
            "project": project.id,
            "sender": sender_id,
            "receiver": project.owner,
            "type": "REQUEST",
        })
        if existing:
            existing.status = "Pending"
            await existing.save()
            return existing

        request = CollaborationRequest(
            project=project.id,
            sender=sender_id,
            receiver=project.owner,
            type="REQUEST",
        )
        await request.insert()

        await Notification(
            recipient=project.owner,
            sender=sender_id,
            type="COLLABORATION_INVITE",
            title="New Collaboration Request",
            message=f'A developer requested to join your project "{project.title}"',
            link="/dashboard?tab=collabs",
        ).insert()

        return request

    async def process_request(self, slug: str, request_id: str, user_id, action: str):
        request = await CollaborationRequest.get(request_id)
        if not request:
            raise HTTPException(status_code=404, detail="Collaboration request not found")

        if str(request.receiver) != str(user_id):
            raise HTTPException(status_code=403, detail="Forbidden: Action unauthorized")

        if request.status != "Pending":
            raise HTTPException(status_code=400, detail="Request is already processed")

        if action == "Accepted":
            request.status = "Accepted"
            collaborator_id = request.receiver if request.type == "INVITE" else request.sender
            project = await Project.get(request.project)
            if project and collaborator_id not in project.collaborators:
                project.collaborators.append(collaborator_id)
                await project.save()

            await Notification(
                recipient=request.sender,
                sender=user_id,
                type="COLLABORATION_INVITE",
                title="Collaboration Request Accepted",
                message=f'Your collaboration request for "{project.title}" was accepted!',
                link=f"/projects/{slug}",
            ).insert()
        else:
            request.status = "Declined"

        await request.save()
        return request


class UserService:
    async def get_profile_by_username(self, username: str):
        user = await User.find_one({"username": username})
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        projects = await Project.find(
            {"owner": user.id, "is_archived": False}
        ).sort("-created_at").to_list()

        return user, projects

    async def update_profile(self, user_id, data: dict):
        user = await User.get(user_id)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        safe_fields = ["headline", "bio", "skills", "interests", "avatar"]
        for field in safe_fields:
            if field in data and data[field] is not None:
                setattr(user, field, data[field])

        await user.save()
        return user


class SearchService:
    async def global_search(self, query: str):
        import re
        pattern = re.compile(query, re.IGNORECASE)

        projects_raw = await Project.find({
            "is_archived": False,
            "$or": [
                {"title": {"$regex": pattern}},
                {"summary": {"$regex": pattern}},
                {"tags": {"$in": [pattern]}},
                {"category": {"$regex": pattern}},
            ]
        }).sort("-created_at").limit(20).to_list()

        users_raw = await User.find({
            "$or": [
                {"username": {"$regex": pattern}},
                {"display_name": {"$regex": pattern}},
                {"headline": {"$regex": pattern}},
            ]
        }).limit(10).to_list()

        return projects_raw, users_raw
