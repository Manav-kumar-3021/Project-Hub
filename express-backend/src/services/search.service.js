import Project from '../models/Project.js';
import User from '../models/User.js';

class SearchService {
  async globalSearch(query) {
    const regex = new RegExp(query, 'i');

    const [projects, users] = await Promise.all([
      Project.find({
        isArchived: false,
        $or: [
          { title: regex },
          { summary: regex },
          { description: regex },
          { tags: { $in: [regex] } },
          { category: regex },
        ],
      })
        .populate('owner', 'id username displayName avatar headline')
        .select('id title slug summary state category tags owner createdAt')
        .sort({ createdAt: -1 })
        .limit(20)
        .lean(),

      User.find({
        $or: [
          { username: regex },
          { displayName: regex },
          { headline: regex },
          { skills: { $in: [regex] } },
        ],
      })
        .select('id username displayName avatar headline skills')
        .limit(10)
        .lean(),
    ]);

    return { projects, users };
  }
}

export default new SearchService();
