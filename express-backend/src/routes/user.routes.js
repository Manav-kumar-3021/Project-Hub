import { Router } from 'express';
import { protect } from '../middlewares/auth.js';
import UserService from '../services/user.service.js';
import { sendSuccess } from '../utils/response.js';

const router = Router();

// GET /api/v1/users/:username — Public profile
router.get('/:username', async (req, res, next) => {
  try {
    const { user, projects } = await UserService.getProfileByUsername(req.params.username);
    sendSuccess(res, 'User profile retrieved.', { user, projects });
  } catch (err) {
    next(err);
  }
});

// PUT /api/v1/users/me — Authenticated: update profile
router.put('/me', protect, async (req, res, next) => {
  try {
    const user = await UserService.updateProfile(req.user.id, req.body);
    sendSuccess(res, 'Profile updated successfully.', { user });
  } catch (err) {
    next(err);
  }
});

export default router;
