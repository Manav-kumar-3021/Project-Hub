from app.models.user import User
from app.models.project import Project
from app.models.follow import Follow
from app.models.bookmark import Bookmark
from app.models.comment import Comment

WEIGHTS = {
    "projects_owned": 10,
    "milestone_completed": 5,
    "followers_received": 3,
    "bookmarks_received": 2,
    "comments_given": 1,
}

RANKS = [
    {"min": 500, "rank": "Principal Engineer", "badge": "⬡"},
    {"min": 250, "rank": "Staff Engineer",     "badge": "◈"},
    {"min": 100, "rank": "Senior Engineer",    "badge": "◆"},
    {"min": 50,  "rank": "Mid Engineer",       "badge": "◇"},
    {"min": 20,  "rank": "Junior Engineer",    "badge": "○"},
    {"min": 0,   "rank": "Newcomer",           "badge": "·"},
]


def get_rank(score: int):
    for r in RANKS:
        if score >= r["min"]:
            return r
    return RANKS[-1]


class ReputationService:
    async def compute_and_update(self, user_id):
        projects = await Project.find({"owner": user_id, "is_archived": False}).to_list()
        project_ids = [p.id for p in projects]

        followers = await Follow.find({"project": {"$in": project_ids}}).count()
        bookmarks = await Bookmark.find({"project": {"$in": project_ids}}).count()
        comments = await Comment.find({"author": user_id}).count()

        milestones_completed = sum(
            1 for p in projects
            for m in (p.milestones or [])
            if m.get("status") == "Completed"
        )

        score = (
            len(projects) * WEIGHTS["projects_owned"] +
            milestones_completed * WEIGHTS["milestone_completed"] +
            followers * WEIGHTS["followers_received"] +
            bookmarks * WEIGHTS["bookmarks_received"] +
            comments * WEIGHTS["comments_given"]
        )

        # Update user score in DB
        user = await User.get(user_id)
        if user:
            user.reputationScore = score
            await user.save()

        rank_info = get_rank(score)
        return {
            "reputationScore": score,
            "rank": rank_info["rank"],
            "badge": rank_info["badge"],
            "details": {
                "projectsOwned": len(projects),
                "milestonesCompleted": milestones_completed,
                "followersReceived": followers,
                "bookmarksReceived": bookmarks,
                "commentsGiven": comments,
            }
        }

    async def get_reputation(self, username: str):
        user = await User.find_one({"username": username})
        if not user:
            return None
        return await self.compute_and_update(user.id)
