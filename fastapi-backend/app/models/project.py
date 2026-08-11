from datetime import datetime
from typing import Annotated, List, Optional
from beanie import Document, Link, Indexed
from pydantic import BaseModel, Field
from app.models.user import User

class Milestone(BaseModel):
    id: str = Field(default_factory=lambda: str(datetime.utcnow().timestamp()))
    title: str
    description: Optional[str] = None
    status: str = "Pending"  # Pending, In Progress, Completed, Blocked
    dueDate: Optional[datetime] = None
    completedAt: Optional[datetime] = None
    createdAt: datetime = Field(default_factory=datetime.utcnow)

class Project(Document):
    title: str
    slug: Annotated[str, Indexed(unique=True)]
    summary: str
    description: Optional[str] = ""
    category: str
    state: str = "Building"
    owner: Link[User]
    collaborators: List[Link[User]] = []
    tags: List[str] = []
    coverImage: Optional[str] = None
    githubUrl: Optional[str] = None
    demoUrl: Optional[str] = None
    milestones: List[Milestone] = []
    viewsCount: int = 0
    likesCount: int = 0
    isArchived: bool = False
    is_flagged: bool = False
    createdAt: datetime = Field(default_factory=datetime.utcnow)
    updatedAt: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "projects"
        indexes = [
            [("state", 1)],
            [("owner", 1)],
        ]
