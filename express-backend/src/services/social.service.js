import Project from '../models/Project.js';
import Follow from '../models/Follow.js';
import Bookmark from '../models/Bookmark.js';
import Comment from '../models/Comment.js';
import Notification from '../models/Notification.js';
import { ApplicationException } from '../middlewares/errorHandler.js';

class SocialService {
  async toggleFollow(slug, userId) {
    const project = await Project.findOne({ slug, isArchived: false });
    if (!project) {
      throw new ApplicationException('Project not found', 404);
    }

    const existing = await Follow.findOne({ user: userId, project: project._id });
    let isFollowing = false;

    if (existing) {
      await Follow.deleteOne({ _id: existing._id });
      isFollowing = false;
    } else {
      await Follow.create({ user: userId, project: project._id });
      isFollowing = true;

      // Trigger notification to project owner if not self
      if (project.owner.toString() !== userId.toString()) {
        await Notification.create({
          recipient: project.owner,
          sender: userId,
          type: 'PROJECT_FOLLOW',
          title: 'New Project Follower',
          message: `Someone started following your project ${project.title}`,
          link: `/projects/${slug}`,
        });
      }
    }

    return { isFollowing };
  }

  async toggleBookmark(slug, userId) {
    const project = await Project.findOne({ slug, isArchived: false });
    if (!project) {
      throw new ApplicationException('Project not found', 404);
    }

    const existing = await Bookmark.findOne({ user: userId, project: project._id });
    let isBookmarked = false;

    if (existing) {
      await Bookmark.deleteOne({ _id: existing._id });
      isBookmarked = false;
    } else {
      await Bookmark.create({ user: userId, project: project._id });
      isBookmarked = true;
    }

    return { isBookmarked };
  }

  async addComment(slug, userId, content) {
    const project = await Project.findOne({ slug, isArchived: false });
    if (!project) {
      throw new ApplicationException('Project not found', 404);
    }

    const comment = await Comment.create({
      project: project._id,
      author: userId,
      content,
    });

    // Notify project owner
    if (project.owner.toString() !== userId.toString()) {
      await Notification.create({
        recipient: project.owner,
        sender: userId,
        type: 'PROJECT_COMMENT',
        title: 'New Project Comment',
        message: `Someone commented on your project ${project.title}`,
        link: `/projects/${slug}`,
      });
    }

    return await comment.populate('author', 'id username displayName avatar');
  }

  async getComments(slug) {
    const project = await Project.findOne({ slug, isArchived: false });
    if (!project) {
      throw new ApplicationException('Project not found', 404);
    }

    return await Comment.find({ project: project._id })
      .populate('author', 'id username displayName avatar')
      .sort({ createdAt: -1 })
      .lean();
  }
}

export default new SocialService();
