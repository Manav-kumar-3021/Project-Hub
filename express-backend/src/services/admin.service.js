import User from '../models/User.js';
import Project from '../models/Project.js';
import Comment from '../models/Comment.js';
import ProjectUpdate from '../models/ProjectUpdate.js';
import { ApplicationException } from '../middlewares/errorHandler.js';

const ALLOWED_ACTIONS = ['Flag', 'Archive', 'Restore'];

class AdminService {
  async getStats() {
    const [totalUsers, totalProjects, totalUpdates, flaggedProjects] = await Promise.all([
      User.countDocuments({ deleted: false }),
      Project.countDocuments({ isArchived: false }),
      ProjectUpdate.countDocuments({}),
      Project.countDocuments({ isFlagged: true }),
    ]);

    return {
      totalUsers,
      totalProjects,
      activeTimelines: totalUpdates,
      flaggedProjects,
    };
  }

  async moderateProject(slug, action) {
    if (!ALLOWED_ACTIONS.includes(action)) {
      throw new ApplicationException(`Invalid moderation action. Allowed: ${ALLOWED_ACTIONS.join(', ')}`, 400);
    }

    const project = await Project.findOne({ slug });
    if (!project) throw new ApplicationException('Project not found', 404);

    if (action === 'Archive') {
      project.isArchived = true;
      project.isFlagged = false;
    } else if (action === 'Flag') {
      project.isFlagged = true;
    } else if (action === 'Restore') {
      project.isArchived = false;
      project.isFlagged = false;
    }

    await project.save();
    return project;
  }
}

export default new AdminService();
