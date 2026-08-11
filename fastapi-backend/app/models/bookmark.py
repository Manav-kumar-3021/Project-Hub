from datetime import datetime
from beanie import Document, Link, Indexed
from pydantic import Field
from app.models.project import Project
from app.models.user import User

class Bookmark(Document):
    user: Link[User]
    project: Link[Project]
    createdAt: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "bookmarks"
