import User from '../models/User.js';

class RecruiterService {
  async searchDevelopers({ skills = '', page = 1, limit = 20 }) {
    const query = { deleted: false, status: 'Active' };

    if (skills) {
      const skillList = skills
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
      if (skillList.length > 0) {
        query.skills = { $in: skillList.map((s) => new RegExp(s, 'i')) };
      }
    }

    const skip = (parseInt(page) - 1) * limit;

    const users = await User.find(query)
      .select(
        'username displayName headline avatar skills experienceLevel reputationScore projectsCount followersCount'
      )
      .sort({ reputationScore: -1, projectsCount: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments(query);

    return {
      users,
      pagination: {
        page: parseInt(page),
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }
}

export default new RecruiterService();
