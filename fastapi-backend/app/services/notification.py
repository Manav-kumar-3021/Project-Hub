from typing import List, Tuple
from app.models.notification import Notification
from app.models.user import User
from app.middleware.error_handler import ApplicationException

class NotificationService:
    @staticmethod
    async def get_user_notifications(user: User) -> Tuple[List[Notification], int]:
        notifications = await Notification.find(Notification.recipient.id == user.id).sort(-Notification.createdAt).limit(30).fetch_links()
        unread_count = await Notification.find(Notification.recipient.id == user.id, Notification.isRead == False).count()
        return notifications, unread_count

    @staticmethod
    async def mark_as_read(notification_id: str, user: User) -> dict:
        notification = await Notification.find_one(Notification.id == notification_id, Notification.recipient.id == user.id)
        if notification:
            notification.isRead = True
            await notification.save()
        return {"success": True}
