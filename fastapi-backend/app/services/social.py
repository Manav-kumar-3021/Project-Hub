from typing import List
from app.models.project import Project
from app.models.follow import Follow
from app.models.bookmark import Bookmark
from app.models.comment import Comment
from app.models.notification import Notification
from app.models.user import User
from app.schemas.social import CommentCreateSchema
from app.middleware.error_handler import ApplicationException

class SocialService:
    @staticmethod
    async def toggle_follow(slug: str, user: User) -> dict:
        project = await Project.find_one(Project.slug == slug, Project.isArchived == False).fetch_links()
        if not project:
            raise ApplicationException("Project not found", status_code=404)

        existing = await Follow.find_one(Follow.user.id == user.id, Follow.project.id == project.id)
        if existing:
            await existing.delete()
            return {"isFollowing": False}
        else:
            follow = Follow(user=user, project=project)
            await follow.insert()

            if str(project.owner.id) != str(user.id):
                notification = Notification(
                    recipient=project.owner,
                    sender=user,
                    type="PROJECT_FOLLOW",
                    title="New Project Follower",
                    message=f"Someone started following your project {project.title}",
                    link=f"/projects/{slug}",
                )
                await notification.insert()

            return {"isFollowing": True}

    @staticmethod
    async def toggle_bookmark(slug: str, user: User) -> dict:
        project = await Project.find_one(Project.slug == slug, Project.isArchived == False)
        if not project:
            raise ApplicationException("Project not found", status_code=404)

        existing = await Bookmark.find_one(Bookmark.user.id == user.id, Bookmark.project.id == project.id)
        if existing:
            await existing.delete()
            return {"isBookmarked": False}
        else:
            bookmark = Bookmark(user=user, project=project)
            await bookmark.insert()
            return {"isBookmarked": True}

    @staticmethod
    async def add_comment(slug: str, user: User, data: CommentCreateSchema) -> Comment:
        project = await Project.find_one(Project.slug == slug, Project.isArchived == False).fetch_links()
        if not project:
            raise ApplicationException("Project not found", status_code=404)

        comment = Comment(project=project, author=user, content=data.content)
        await comment.insert()

        if str(project.owner.id) != str(user.id):
            notification = Notification(
                recipient=project.owner,
                sender=user,
                type="PROJECT_COMMENT",
                title="New Project Comment",
                message=f"Someone commented on your project {project.title}",
                link=f"/projects/{slug}",
            )
            await notification.insert()

        await comment.fetch_link(Comment.author)
        return comment

    @staticmethod
    async def get_comments(slug: str) -> List[Comment]:
        project = await Project.find_one(Project.slug == slug, Project.isArchived == False)
        if not project:
            raise ApplicationException("Project not found", status_code=404)

        return await Comment.find(Comment.project.id == project.id).sort(-Comment.createdAt).fetch_links()
