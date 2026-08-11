from pydantic import BaseModel
from typing import List, Optional


class ProfileUpdateSchema(BaseModel):
    headline: Optional[str] = None
    bio: Optional[str] = None
    skills: Optional[List[str]] = None
    interests: Optional[List[str]] = None
    avatar: Optional[str] = None


class InviteCollaboratorSchema(BaseModel):
    username: str


class ProcessCollaborationSchema(BaseModel):
    status: str  # 'Accepted' | 'Declined'
