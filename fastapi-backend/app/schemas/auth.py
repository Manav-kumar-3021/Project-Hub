from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List
from datetime import datetime

class UserRegisterRequest(BaseModel):
    username: str = Field(min_length=3, max_length=30, pattern=r"^[a-zA-Z0-9_]+$")
    displayName: str = Field(min_length=2, max_length=50)
    email: EmailStr
    password: str = Field(min_length=8)

class UserLoginRequest(BaseModel):
    email: EmailStr
    password: str

class GoogleAuthRequest(BaseModel):
    token: str

class VerifyEmailRequest(BaseModel):
    token: str

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ResetPasswordRequest(BaseModel):
    token: str
    password: str = Field(min_length=8)

class ChangePasswordRequest(BaseModel):
    currentPassword: str
    newPassword: str = Field(min_length=8)

class UserResponseModel(BaseModel):
    id: str = Field(alias="_id")
    username: str
    displayName: str
    email: EmailStr
    avatar: Optional[str] = None
    banner: Optional[str] = None
    bio: Optional[str] = None
    headline: Optional[str] = None
    location: Optional[str] = None
    website: Optional[str] = None
    github: Optional[str] = None
    linkedin: Optional[str] = None
    portfolio: Optional[str] = None
    skills: List[str] = []
    interests: List[str] = []
    experienceLevel: str
    followersCount: int
    followingCount: int
    projectsCount: int
    bookmarksCount: int
    verified: bool
    emailVerified: bool
    googleAccount: bool
    roles: List[str]
    status: str
    lastSeen: datetime
    createdAt: datetime
    updatedAt: datetime

    # Custom serializer config to parse MongoDB ObjectID and handle camelCase
    model_config = {
        "populate_by_name": True,
        "json_encoders": {
            datetime: lambda v: v.isoformat() + "Z"
        }
    }

    @classmethod
    def from_db_model(cls, user_doc) -> "UserResponseModel":
        data = user_doc.model_dump()
        data["_id"] = str(user_doc.id)
        return cls(**data)

# Alias for backward compatibility / other schema files
UserResponse = UserResponseModel

