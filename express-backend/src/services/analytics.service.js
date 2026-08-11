import Project from '../models/Project.js';
import Follow from '../models/Follow.js';
import Bookmark from '../models/Bookmark.js';
import Comment from '../models/Comment.js';
import ProjectUpdate from '../models/ProjectUpdate.js';
import { ApplicationException } from '../middlewares/errorHandler.js';

class AnalyticsService {
  async getProjectAnalytics(slug, requestingUserId) {
    const project = await Project.findOne({ slug, isArchived: false });
    if (!project) {
      throw new ApplicationException('Project not found', 404);
    }

    // Only owner can see full analytics
    const isOwner = project.owner.toString() === requestingUserId?.toString();

    const [followers, bookmarks, comments, updates] = await Promise.all([
      Follow.countDocuments({ project: project._id }),
      Bookmark.countDocuments({ project: project._id }),
      Comment.countDocuments({ project: project._id }),
      ProjectUpdate.countDocuments({ project: project._id }),
    ]);

    return {
      projectId: project._id,
      slug: project.slug,
      title: project.title,
      state: project.state,
      views: project.viewCount || 0,
      followers,
      bookmarks,
      comments,
      updatesCount: updates,
      milestonesTotal: project.milestones?.length || 0,
      milestonesCompleted: project.milestones?.filter(m => m.status === 'completed').length || 0,
      collaboratorsCount: project.collaborators?.length || 0,
      isOwner,
    };
  }
}

export default new AnalyticsService();
