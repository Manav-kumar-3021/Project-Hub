import socialService from '../services/social.service.js';
import { sendSuccess } from '../utils/response.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';

class SocialController {
  toggleFollow = asyncHandler(async (req, res) => {
    const result = await socialService.toggleFollow(req.params.slug, req.user.id);
    return sendSuccess(res, 'Project follow status updated.', result);
  });

  toggleBookmark = asyncHandler(async (req, res) => {
    const result = await socialService.toggleBookmark(req.params.slug, req.user.id);
    return sendSuccess(res, 'Project bookmark status updated.', result);
  });

  addComment = asyncHandler(async (req, res) => {
    const comment = await socialService.addComment(req.params.slug, req.user.id, req.body.content);
    return sendSuccess(res, 'Comment posted.', { comment }, 201);
  });

  getComments = asyncHandler(async (req, res) => {
    const comments = await socialService.getComments(req.params.slug);
    return sendSuccess(res, 'Comments retrieved.', { comments });
  });
}

export default new SocialController();
