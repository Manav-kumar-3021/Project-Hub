from fastapi import APIRouter, Depends, status
from pydantic import BaseModel
from typing import Optional
from app.models.user import User
from app.dependencies.auth import get_current_user
from app.services.roadmap import RoadmapService
from app.utils.response import send_success

router = APIRouter(prefix="/projects/{slug}/roadmap", tags=["Roadmap Timeline"])
roadmap_svc = RoadmapService()


# ── Pydantic Schemas ─────────────────────────────────────────────────────────

class RoadmapItemCreate(BaseModel):
    title: str
    startDate: str
    endDate: str
    status: Optional[str] = "Todo"


class RoadmapItemUpdate(BaseModel):
    title: Optional[str] = None
    startDate: Optional[str] = None
    endDate: Optional[str] = None
    status: Optional[str] = None


# ── Endpoints ─────────────────────────────────────────────────────────────────

@router.get("/")
async def get_roadmap(slug: str, current_user: User = Depends(get_current_user)):
    roadmap = await roadmap_svc.get_roadmap(slug)
    serialized = []
    for item in roadmap:
        i_dict = item.model_dump()
        i_dict["id"] = str(item.id)
        i_dict["project"] = str(item.project)
        i_dict["startDate"] = item.start_date.isoformat()
        i_dict["endDate"] = item.end_date.isoformat()
        serialized.append(i_dict)

    return send_success(
        message="Roadmap items retrieved.",
        data={"roadmap": serialized}
    )


@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_roadmap_item(
    slug: str,
    body: RoadmapItemCreate,
    current_user: User = Depends(get_current_user),
):
    item = await roadmap_svc.create_roadmap_item(slug, current_user.id, body.model_dump(exclude_none=True))
    i_dict = item.model_dump()
    i_dict["id"] = str(item.id)
    i_dict["project"] = str(item.project)
    i_dict["startDate"] = item.start_date.isoformat()
    i_dict["endDate"] = item.end_date.isoformat()

    return send_success(
        message="Roadmap item created successfully.",
        data={"item": i_dict},
        status_code=201
    )


@router.put("/{item_id}")
async def update_roadmap_item(
    slug: str,
    item_id: str,
    body: RoadmapItemUpdate,
    current_user: User = Depends(get_current_user),
):
    item = await roadmap_svc.update_roadmap_item(
        slug, item_id, current_user.id, body.model_dump(exclude_none=True)
    )
    i_dict = item.model_dump()
    i_dict["id"] = str(item.id)
    i_dict["project"] = str(item.project)
    i_dict["startDate"] = item.start_date.isoformat()
    i_dict["endDate"] = item.end_date.isoformat()

    return send_success(
        message="Roadmap item updated successfully.",
        data={"item": i_dict}
    )
