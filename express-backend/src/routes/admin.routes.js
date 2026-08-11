import { Router } from 'express';
import { protect } from '../middlewares/auth.js';
import AdminService from '../services/admin.service.js';
import { sendSuccess } from '../utils/response.js';
import { ROLES } from '../constants/index.js';

const router = Router();

// Admin-only middleware
const requireAdmin = (req, res, next) => {
  const isAdmin = req.user?.roles?.some(r =>
    r === ROLES.ADMINISTRATOR || r === ROLES.SUPER_ADMINISTRATOR || r === ROLES.MODERATOR
  );
  if (!isAdmin) {
    const err = new Error('Forbidden: Admin access required');
    err.statusCode = 403;
    err.isOperational = true;
    return next(err);
  }
  next();
};

// GET /api/v1/admin/stats
router.get('/stats', protect, requireAdmin, async (req, res, next) => {
  try {
    const stats = await AdminService.getStats();
    sendSuccess(res, 'Platform stats retrieved.', stats);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/admin/projects/:slug/moderation
router.patch('/projects/:slug/moderation', protect, requireAdmin, async (req, res, next) => {
  try {
    const { action } = req.body;
    const project = await AdminService.moderateProject(req.params.slug, action);
    sendSuccess(res, `Project ${action.toLowerCase()}d successfully.`, { project });
  } catch (err) {
    next(err);
  }
});

export default router;
