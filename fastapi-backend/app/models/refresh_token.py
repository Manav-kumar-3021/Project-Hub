from datetime import datetime
from typing import Annotated, Optional
from beanie import Document, Link, Indexed
from app.models.user import User

class RefreshToken(Document):
    user: Link[User]
    token: Annotated[str, Indexed(unique=True)]
    expiresAt: datetime
    revoked: bool = False
    replacedByToken: Optional[str] = None
    createdAt: datetime = datetime.utcnow

    class Settings:
        name = "refreshtokens"
        indexes = [
            "user",
        ]
