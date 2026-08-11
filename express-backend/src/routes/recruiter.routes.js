import { Router } from 'express';
import { protect } from '../middlewares/auth.js';
import RecruiterService from '../services/recruiter.service.js';
import { sendSuccess } from '../utils/response.js';

const router = Router();

// GET /api/v1/recruiter/search
router.get('/search', protect, async (req, res, next) => {
  try {
    const { skills, page } = req.query;
    const result = await RecruiterService.searchDevelopers({ skills, page });
    sendSuccess(res, 'Developer search results retrieved.', result);
  } catch (err) {
    next(err);
  }
});

export default router;
