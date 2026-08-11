import { Router } from 'express';
import { protect } from '../middlewares/auth.js';
import AnalyticsService from '../services/analytics.service.js';
import { sendSuccess } from '../utils/response.js';

const router = Router();

// GET /api/v1/analytics/projects/:slug
router.get('/projects/:slug', protect, async (req, res, next) => {
  try {
    const analytics = await AnalyticsService.getProjectAnalytics(
      req.params.slug,
      req.user?.id
    );
    sendSuccess(res, 'Analytics retrieved successfully.', analytics);
  } catch (err) {
    next(err);
  }
});

export default router;
