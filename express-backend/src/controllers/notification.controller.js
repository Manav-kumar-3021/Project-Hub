import notificationService from '../services/notification.service.js';
import { sendSuccess } from '../utils/response.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';

class NotificationController {
  getUserNotifications = asyncHandler(async (req, res) => {
    const data = await notificationService.getUserNotifications(req.user.id);
    return sendSuccess(res, 'Notifications retrieved.', data);
  });

  markAsRead = asyncHandler(async (req, res) => {
    const data = await notificationService.markAsRead(req.params.id, req.user.id);
    return sendSuccess(res, 'Notification marked as read.', data);
  });
}

export default new NotificationController();
