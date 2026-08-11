import Notification from '../models/Notification.js';

class NotificationService {
  async getUserNotifications(userId) {
    const notifications = await Notification.find({ recipient: userId })
      .populate('sender', 'id username displayName avatar')
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();

    const unreadCount = await Notification.countDocuments({ recipient: userId, isRead: false });

    return { notifications, unreadCount };
  }

  async markAsRead(notificationId, userId) {
    await Notification.updateOne(
      { _id: notificationId, recipient: userId },
      { isRead: true }
    );
    return { success: true };
  }
}

export default new NotificationService();
