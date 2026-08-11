from datetime import datetime
from beanie import Document, Link, Indexed
from pydantic import Field
from app.models.project import Project
from app.models.user import User

class Comment(Document):
    project: Link[Project]
    author: Link[User]
    content: str
    createdAt: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "comments"
