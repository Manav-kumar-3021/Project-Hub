from typing import Optional, List, Any
from datetime import datetime
from beanie import Document, PydanticObjectId
from pydantic import Field


class GithubRepo(Document):
    project: PydanticObjectId
    repo_name: str
    stars: int = 0
    forks: int = 0
    open_issues: int = 0
    recent_commits: List[Any] = []
    recent_prs: List[Any] = []
    last_synced_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "githubrepos"
        keep_nulls = False
        is_fallback = True
