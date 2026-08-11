import { Router } from 'express';
import { protect } from '../middlewares/auth.js';
import GithubService from '../services/github.service.js';
import { sendSuccess } from '../utils/response.js';

const router = Router({ mergeParams: true });

// POST /api/v1/projects/:slug/github/sync
router.post('/sync', protect, async (req, res, next) => {
  try {
    const stats = await GithubService.syncRepo(req.params.slug);
    sendSuccess(res, 'GitHub repository details synced successfully.', { stats });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/projects/:slug/github/stats
router.get('/stats', protect, async (req, res, next) => {
  try {
    const stats = await GithubService.getRepoStats(req.params.slug);
    sendSuccess(res, 'GitHub stats retrieved.', { stats });
  } catch (err) {
    next(err);
  }
});

export default router;
