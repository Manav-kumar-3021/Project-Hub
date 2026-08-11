from datetime import datetime
from typing import Annotated, List, Optional
from beanie import Document, Indexed
from pydantic import Field, EmailStr
import bcrypt

class User(Document):
    username: Annotated[str, Indexed(unique=True)]
    displayName: str
    email: Annotated[str, Indexed(unique=True)]
    passwordHash: Optional[str] = None
    avatar: Optional[str] = None
    banner: Optional[str] = None
    bio: Optional[str] = None
    headline: Optional[str] = None
    location: Optional[str] = None
    website: Optional[str] = None
    github: Optional[str] = None
    linkedin: Optional[str] = None
    portfolio: Optional[str] = None
    skills: List[str] = Field(default_factory=list)
    interests: List[str] = Field(default_factory=list)
    experienceLevel: str = "Junior"
    followersCount: int = 0
    followingCount: int = 0
    projectsCount: int = 0
    bookmarksCount: int = 0
    reputationScore: int = 0
    verified: bool = False
    emailVerified: bool = False
    googleAccount: bool = False
    roles: List[str] = Field(default_factory=lambda: ["User"])
    status: str = "Active"
    lastSeen: datetime = Field(default_factory=datetime.utcnow)
    deleted: bool = False
    deletedAt: Optional[datetime] = None
    createdAt: datetime = Field(default_factory=datetime.utcnow)
    updatedAt: datetime = Field(default_factory=datetime.utcnow)

    # Password hashing helper
    @staticmethod
    def hash_password(password: str) -> str:
        salt = bcrypt.gensalt(10)
        return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")

    def check_password(self, password: str) -> bool:
        if not self.passwordHash:
            return False
        return bcrypt.checkpw(password.encode("utf-8"), self.passwordHash.encode("utf-8"))

    class Settings:
        name = "users"
        indexes = [
            [("status", 1)],
            [("reputationScore", -1)],
        ]
