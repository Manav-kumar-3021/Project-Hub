from fastapi import APIRouter, Depends
from app.models.user import User
from app.dependencies.auth import get_current_user
from app.services.notification import NotificationService
from app.utils.response import send_success

router = APIRouter(prefix="/notifications", tags=["Notifications"])

@router.get("/")
async def get_user_notifications(current_user: User = Depends(get_current_user)):
    notifications, unread_count = await NotificationService.get_user_notifications(current_user)
    serialized = []
    for n in notifications:
        n_dict = n.model_dump()
        n_dict["id"] = str(n.id)
        if n.sender:
            sender_dict = n.sender.model_dump()
            sender_dict["id"] = str(n.sender.id)
            n_dict["sender"] = sender_dict
        serialized.append(n_dict)

    return send_success(
        message="Notifications retrieved.",
        data={
            "notifications": serialized,
            "unreadCount": unread_count,
        },
    )

@router.patch("/{notification_id}/read")
async def mark_as_read(notification_id: str, current_user: User = Depends(get_current_user)):
    result = await NotificationService.mark_as_read(notification_id, current_user)
    return send_success(
        message="Notification marked as read.",
        data=result,
    )
