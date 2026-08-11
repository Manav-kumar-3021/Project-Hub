from datetime import datetime
from typing import Annotated, Optional
from beanie import Document, Link, Indexed
from pydantic import Field
from app.models.user import User

class Notification(Document):
    recipient: Link[User]
    sender: Optional[Link[User]] = None
    type: str
    title: str
    message: str
    link: Optional[str] = None
    isRead: bool = False
    createdAt: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "notifications"
        indexes = [
            [("recipient", 1)],
            [("isRead", 1)],
            [("createdAt", -1)],
        ]
