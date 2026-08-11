from datetime import datetime
from beanie import Document, PydanticObjectId
from pydantic import Field


class RoadmapItem(Document):
    project: PydanticObjectId
    title: str
    start_date: datetime
    end_date: datetime
    status: str = "Todo"  # 'Todo' | 'InProgress' | 'Completed'
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "roadmapitems"
        indexes = [
            [("status", 1)],
        ]
