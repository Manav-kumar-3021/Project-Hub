from typing import Optional
from app.models.user import User


class RecruiterService:
    async def search_developers(self, skills: Optional[str] = None, page: int = 1, limit: int = 20):
        query = {"deleted": False, "status": "Active"}

        if skills:
            skill_list = [s.strip() for s in skills.split(",") if s.strip()]
            if skill_list:
                # Case-insensitive partial match on any skill
                query["skills"] = {
                    "$in": [{"$regex": s, "$options": "i"} for s in skill_list]
                }

        skip = (page - 1) * limit

        users = await User.find(query).sort(
            [("reputationScore", -1), ("projectsCount", -1)]
        ).skip(skip).limit(limit).to_list()

        total = await User.find(query).count()

        # Only return safe public fields
        user_list = []
        for u in users:
            user_list.append({
                "id": str(u.id),
                "username": u.username,
                "displayName": u.displayName,
                "headline": u.headline,
                "avatar": u.avatar,
                "skills": u.skills,
                "experienceLevel": u.experienceLevel,
                "reputationScore": u.reputationScore,
                "projectsCount": u.projectsCount,
                "followersCount": u.followersCount,
            })

        return {
            "users": user_list,
            "pagination": {
                "page": page,
                "limit": limit,
                "total": total,
                "pages": (total + limit - 1) // limit,
            }
        }
