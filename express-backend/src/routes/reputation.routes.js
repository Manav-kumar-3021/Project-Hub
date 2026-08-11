import { Router } from 'express';
import ReputationService from '../services/reputation.service.js';
import { sendSuccess } from '../utils/response.js';

const router = Router({ mergeParams: true });

// GET /api/v1/users/:username/reputation
router.get('/', async (req, res, next) => {
  try {
    const data = await ReputationService.getReputation(req.params.username);
    if (!data) {
      const err = new Error('User not found');
      err.statusCode = 404;
      return next(err);
    }
    sendSuccess(res, 'Reputation stats retrieved.', data);
  } catch (err) {
    next(err);
  }
});

export default router;
