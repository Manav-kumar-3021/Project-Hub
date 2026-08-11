import random
from datetime import datetime
from typing import List, Optional, Tuple
from beanie import PydanticObjectId
from app.models.project import Project, Milestone
from app.models.project_update import ProjectUpdate
from app.models.user import User
from app.schemas.project import ProjectCreateSchema, ProjectUpdateSchema, MilestoneCreateSchema, MilestoneUpdateSchema, ProjectUpdateCreateSchema
from app.utils.slug import generate_slug
from app.middleware.error_handler import ApplicationException

class ProjectService:
    @staticmethod
    async def create_project(user: User, data: ProjectCreateSchema) -> Project:
        slug = generate_slug(data.title)
        
        # Ensure slug uniqueness
        existing = await Project.find_one(Project.slug == slug)
        if existing:
            slug = f"{slug}-{random.randint(1000, 9999)}"

        project = Project(
            title=data.title,
            slug=slug,
            summary=data.summary,
            description=data.description or "",
            category=data.category,
            state=data.state or "Building",
            owner=user,
            tags=[t.lower() for t in (data.tags or [])],
            githubUrl=data.githubUrl,
            demoUrl=data.demoUrl,
        )
        await project.insert()
        await project.fetch_link(Project.owner)
        return project

    @staticmethod
    async def get_projects(
        page: int = 1,
        limit: int = 10,
        state: Optional[str] = None,
        tag: Optional[str] = None,
        search: Optional[str] = None,
        category: Optional[str] = None,
    ) -> Tuple[List[Project], int]:
        query = Project.find(Project.isArchived == False)

        if state:
            query = query.find(Project.state == state)
        if category:
            query = query.find(Project.category == category)
        if tag:
            query = query.find(Project.tags == tag.lower())

        total = await query.count()
        skip = (page - 1) * limit
        projects = await query.sort(-Project.createdAt).skip(skip).limit(limit).fetch_links()

        return projects, total

    @staticmethod
    async def get_project_by_slug(slug: str) -> Project:
        project = await Project.find_one(Project.slug == slug, Project.isArchived == False).fetch_links()
        if not project:
            raise ApplicationException("Project not found", status_code=404)

        # Async view increment
        project.viewsCount += 1
        await project.save()

        return project

    @staticmethod
    async def update_project(slug: str, user: User, data: ProjectUpdateSchema) -> Project:
        project = await Project.find_one(Project.slug == slug, Project.isArchived == False).fetch_links()
        if not project:
            raise ApplicationException("Project not found", status_code=404)

        if str(project.owner.id) != str(user.id):
            raise ApplicationException("Forbidden: You do not own this project", status_code=403)

        update_dict = data.model_dump(exclude_unset=True)
        for key, value in update_dict.items():
            setattr(project, key, value)

        project.updatedAt = datetime.utcnow()
        await project.save()
        return project

    @staticmethod
    async def archive_project(slug: str, user: User) -> dict:
        project = await Project.find_one(Project.slug == slug)
        if not project:
            raise ApplicationException("Project not found", status_code=404)

        if str(project.owner.id) != str(user.id):
            raise ApplicationException("Forbidden: You do not own this project", status_code=403)

        project.isArchived = True
        await project.save()
        return {"id": str(project.id), "slug": project.slug, "isArchived": True}

    @staticmethod
    async def add_milestone(slug: str, user: User, data: MilestoneCreateSchema) -> Project:
        project = await Project.find_one(Project.slug == slug, Project.isArchived == False).fetch_links()
        if not project:
            raise ApplicationException("Project not found", status_code=404)

        if str(project.owner.id) != str(user.id):
            raise ApplicationException("Forbidden", status_code=403)

        new_milestone = Milestone(
            title=data.title,
            description=data.description,
            dueDate=data.dueDate,
        )
        project.milestones.append(new_milestone)
        project.updatedAt = datetime.utcnow()
        await project.save()
        return project

    @staticmethod
    async def update_milestone(slug: str, milestone_id: str, user: User, data: MilestoneUpdateSchema) -> Project:
        project = await Project.find_one(Project.slug == slug, Project.isArchived == False).fetch_links()
        if not project:
            raise ApplicationException("Project not found", status_code=404)

        if str(project.owner.id) != str(user.id):
            raise ApplicationException("Forbidden", status_code=403)

        target = None
        for m in project.milestones:
            if m.id == milestone_id:
                target = m
                break

        if not target:
            raise ApplicationException("Milestone not found", status_code=404)

        if data.title is not None: target.title = data.title
        if data.description is not None: target.description = data.description
        if data.status is not None:
            target.status = data.status
            if data.status == "Completed" and not target.completedAt:
                target.completedAt = datetime.utcnow()
        if data.dueDate is not None: target.dueDate = data.dueDate

        project.updatedAt = datetime.utcnow()
        await project.save()
        return project

    @staticmethod
    async def create_project_update(slug: str, user: User, data: ProjectUpdateCreateSchema) -> ProjectUpdate:
        project = await Project.find_one(Project.slug == slug, Project.isArchived == False)
        if not project:
            raise ApplicationException("Project not found", status_code=404)

        update = ProjectUpdate(
            project=project,
            author=user,
            title=data.title,
            content=data.content,
            updateType=data.updateType or "General Update",
            mediaUrls=data.mediaUrls or [],
        )
        await update.insert()
        await update.fetch_link(ProjectUpdate.author)
        return update

    @staticmethod
    async def get_project_updates(slug: str) -> List[ProjectUpdate]:
        project = await Project.find_one(Project.slug == slug, Project.isArchived == False)
        if not project:
            raise ApplicationException("Project not found", status_code=404)

        return await ProjectUpdate.find(ProjectUpdate.project.id == project.id).sort(-ProjectUpdate.createdAt).fetch_links()
