from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field, HttpUrl
from app.schemas.auth import UserResponse

class MilestoneCreateSchema(BaseModel):
    title: str = Field(..., min_length=2)
    description: Optional[str] = None
    dueDate: Optional[datetime] = None

class MilestoneUpdateSchema(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None  # Pending, In Progress, Completed, Blocked
    dueDate: Optional[datetime] = None

class MilestoneResponse(BaseModel):
    id: str
    title: str
    description: Optional[str] = None
    status: str
    dueDate: Optional[datetime] = None
    completedAt: Optional[datetime] = None

class ProjectCreateSchema(BaseModel):
    title: str = Field(..., min_length=3, max_length=100)
    summary: str = Field(..., min_length=10, max_length=300)
    description: Optional[str] = ""
    category: str
    state: Optional[str] = "Building"
    tags: Optional[List[str]] = []
    githubUrl: Optional[str] = None
    demoUrl: Optional[str] = None

class ProjectUpdateSchema(BaseModel):
    title: Optional[str] = None
    summary: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    state: Optional[str] = None
    tags: Optional[List[str]] = None
    githubUrl: Optional[str] = None
    demoUrl: Optional[str] = None

class ProjectResponse(BaseModel):
    id: str
    title: str
    slug: str
    summary: str
    description: Optional[str] = ""
    category: str
    state: str
    coverImage: Optional[str] = None
    githubUrl: Optional[str] = None
    demoUrl: Optional[str] = None
    tags: List[str] = []
    owner: UserResponse
    milestones: List[MilestoneResponse] = []
    viewsCount: int = 0
    likesCount: int = 0
    createdAt: datetime
    updatedAt: datetime

class ProjectUpdateCreateSchema(BaseModel):
    title: str = Field(..., min_length=3, max_length=120)
    content: str = Field(..., min_length=10)
    updateType: Optional[str] = "General Update"
    mediaUrls: Optional[List[str]] = []

class ProjectUpdateResponse(BaseModel):
    id: str
    title: str
    content: str
    updateType: str
    mediaUrls: List[str] = []
    author: UserResponse
    createdAt: datetime
