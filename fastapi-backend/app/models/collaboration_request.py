from typing import Optional, List
from datetime import datetime
from beanie import Document, PydanticObjectId
from pydantic import Field


class CollaborationRequest(Document):
    project: PydanticObjectId
    sender: PydanticObjectId
    receiver: PydanticObjectId
    type: str  # 'INVITE' | 'REQUEST'
    status: str = "Pending"  # 'Pending' | 'Accepted' | 'Declined'
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "collaborationrequests"
