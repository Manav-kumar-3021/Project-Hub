from datetime import datetime
from typing import List, Optional
from beanie import Document, Link, Indexed
from pydantic import Field
from app.models.project import Project
from app.models.user import User

class ProjectUpdate(Document):
    project: Link[Project]
    author: Link[User]
    title: str
    content: str
    updateType: str = "General Update"
    mediaUrls: List[str] = []
    createdAt: datetime = Field(default_factory=datetime.utcnow)
    updatedAt: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "projectupdates"
