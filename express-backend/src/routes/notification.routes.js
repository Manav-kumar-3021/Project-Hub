import express from 'express';
import notificationController from '../controllers/notification.controller.js';
import { protect } from '../middlewares/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', notificationController.getUserNotifications);
router.patch('/:id/read', notificationController.markAsRead);

export default router;
