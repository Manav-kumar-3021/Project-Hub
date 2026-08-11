from datetime import datetime
from typing import Annotated
from beanie import Document, Link, Indexed
from app.models.user import User

class PasswordResetToken(Document):
    user: Link[User]
    token: Annotated[str, Indexed(unique=True)]
    expiresAt: datetime
    createdAt: datetime = datetime.utcnow

    class Settings:
        name = "passwordresettokens"
        indexes = [
            "user",
        ]
