import User from '../models/User.js';
import Project from '../models/Project.js';
import Follow from '../models/Follow.js';
import Bookmark from '../models/Bookmark.js';
import Comment from '../models/Comment.js';

// Reputation formula weights
const WEIGHTS = {
  projectsOwned: 10,
  milestoneCompleted: 5,
  followersReceived: 3,
  bookmarksReceived: 2,
  commentsGiven: 1,
};

// Rank tier thresholds
const RANKS = [
  { min: 500, rank: 'Principal Engineer', badge: '⬡' },
  { min: 250, rank: 'Staff Engineer', badge: '◈' },
  { min: 100, rank: 'Senior Engineer', badge: '◆' },
  { min: 50,  rank: 'Mid Engineer',    badge: '◇' },
  { min: 20,  rank: 'Junior Engineer', badge: '○' },
  { min: 0,   rank: 'Newcomer',        badge: '·' },
];

function getRankFromScore(score) {
  return RANKS.find((r) => score >= r.min) || RANKS[RANKS.length - 1];
}

class ReputationService {
  async computeAndUpdate(userId) {
    const user = await User.findById(userId);
    if (!user) return null;

    const userProjects = await Project.find({ owner: userId, isArchived: false });
    const projectIds = userProjects.map(p => p._id);

    const [followers, bookmarks, comments] = await Promise.all([
      Follow.countDocuments({ project: { $in: projectIds } }),
      Bookmark.countDocuments({ project: { $in: projectIds } }),
      Comment.countDocuments({ author: userId }),
    ]);

    const projects = userProjects;

    const milestonesCompleted = projects.reduce(
      (sum, p) => sum + (p.milestones || []).filter((m) => m.status === 'Completed').length,
      0
    );

    const score =
      projects.length * WEIGHTS.projectsOwned +
      milestonesCompleted * WEIGHTS.milestoneCompleted +
      followers * WEIGHTS.followersReceived +
      bookmarks * WEIGHTS.bookmarksReceived +
      comments * WEIGHTS.commentsGiven;

    await User.findByIdAndUpdate(userId, { reputationScore: score });

    const { rank, badge } = getRankFromScore(score);
    return {
      reputationScore: score,
      rank,
      badge,
      details: {
        projectsOwned: projects.length,
        milestonesCompleted,
        followersReceived: followers,
        bookmarksReceived: bookmarks,
        commentsGiven: comments,
      },
    };
  }

  async getReputation(username) {
    const user = await User.findOne({ username });
    if (!user) return null;
    return this.computeAndUpdate(user._id);
  }
}

export default new ReputationService();
