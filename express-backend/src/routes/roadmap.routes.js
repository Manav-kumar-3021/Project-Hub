import { Router } from 'express';
import { protect } from '../middlewares/auth.js';
import RoadmapService from '../services/roadmap.service.js';
import { sendSuccess } from '../utils/response.js';

const router = Router({ mergeParams: true });

// GET /api/v1/projects/:slug/roadmap
router.get('/', protect, async (req, res, next) => {
  try {
    const roadmap = await RoadmapService.getRoadmap(req.params.slug);
    sendSuccess(res, 'Roadmap items retrieved.', { roadmap });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/projects/:slug/roadmap
router.post('/', protect, async (req, res, next) => {
  try {
    const item = await RoadmapService.createRoadmapItem(req.params.slug, req.user.id, req.body);
    sendSuccess(res, 'Roadmap item created successfully.', { item }, 201);
  } catch (err) {
    next(err);
  }
});

// PUT /api/v1/projects/:slug/roadmap/:itemId
router.put('/:itemId', protect, async (req, res, next) => {
  try {
    const item = await RoadmapService.updateRoadmapItem(
      req.params.slug,
      req.params.itemId,
      req.user.id,
      req.body
    );
    sendSuccess(res, 'Roadmap item updated successfully.', { item });
  } catch (err) {
    next(err);
  }
});

export default router;
