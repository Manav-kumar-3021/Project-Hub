import { Router } from 'express';
import { protect } from '../middlewares/auth.js';
import CollaborationService from '../services/collaboration.service.js';
import SearchService from '../services/search.service.js';
import { sendSuccess } from '../utils/response.js';

const router = Router();

// POST /api/v1/projects/:slug/collaborators/invite
router.post('/:slug/collaborators/invite', protect, async (req, res, next) => {
  try {
    const result = await CollaborationService.inviteCollaborator(
      req.params.slug,
      req.user.id,
      req.body.username
    );
    sendSuccess(res, 'Invitation sent successfully.', { request: result });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/projects/:slug/collaborators/join
router.post('/:slug/collaborators/join', protect, async (req, res, next) => {
  try {
    const result = await CollaborationService.requestToJoin(req.params.slug, req.user.id);
    sendSuccess(res, 'Collaboration request sent.', { request: result });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/projects/:slug/collaborators/:requestId/status
router.patch('/:slug/collaborators/:requestId/status', protect, async (req, res, next) => {
  try {
    const result = await CollaborationService.processRequest(
      req.params.slug,
      req.params.requestId,
      req.user.id,
      req.body.status
    );
    sendSuccess(res, `Collaboration request ${req.body.status.toLowerCase()}.`, { request: result });
  } catch (err) {
    next(err);
  }
});

export default router;

// --- Inline Search router (mounted separately) ---
export const searchRouter = Router();

searchRouter.get('/', async (req, res, next) => {
  try {
    const q = req.query.q?.trim();
    if (!q || q.length < 2) {
      return sendSuccess(res, 'Search results retrieved.', { projects: [], users: [] });
    }
    const results = await SearchService.globalSearch(q);
    sendSuccess(res, 'Search results retrieved.', results);
  } catch (err) {
    next(err);
  }
});
