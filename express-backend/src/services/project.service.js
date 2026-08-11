import Project from '../models/Project.js';
import ProjectUpdate from '../models/ProjectUpdate.js';
import { generateSlug } from '../utils/slug.js';
import { ApplicationException } from '../middlewares/errorHandler.js';

class ProjectService {
  async createProject(userId, projectData) {
    let slug = generateSlug(projectData.title);
    
    // Ensure slug uniqueness
    const slugExists = await Project.findOne({ slug });
    if (slugExists) {
      slug = `${slug}-${Math.floor(1000 + Math.random() * 9000)}`;
    }

    const project = await Project.create({
      ...projectData,
      slug,
      owner: userId,
    });

    return await project.populate('owner', 'id username displayName avatar headline');
  }

  async getProjects({ page = 1, limit = 10, state, tag, search, category }) {
    const query = { isArchived: false };

    if (state) query.state = state;
    if (category) query.category = category;
    if (tag) query.tags = tag.toLowerCase();
    if (search) {
      query.$text = { $search: search };
    }

    const skip = (page - 1) * limit;

    const [projects, total] = await Promise.all([
      Project.find(query)
        .populate('owner', 'id username displayName avatar headline')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Project.countDocuments(query),
    ]);

    return {
      projects,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getProjectBySlug(slug) {
    const project = await Project.findOne({ slug, isArchived: false })
      .populate('owner', 'id username displayName avatar headline bio skills')
      .populate('collaborators', 'id username displayName avatar');

    if (!project) {
      throw new ApplicationException('Project not found', 404);
    }

    // Increment view count asynchronously
    Project.updateOne({ _id: project._id }, { $inc: { viewsCount: 1 } }).exec();

    return project;
  }

  async updateProject(slug, userId, updateData) {
    const project = await Project.findOne({ slug, isArchived: false });
    if (!project) {
      throw new ApplicationException('Project not found', 404);
    }

    if (project.owner.toString() !== userId.toString()) {
      throw new ApplicationException('Forbidden: You do not own this project', 403);
    }

    Object.assign(project, updateData);
    await project.save();

    return await project.populate('owner', 'id username displayName avatar headline');
  }

  async archiveProject(slug, userId) {
    const project = await Project.findOne({ slug });
    if (!project) {
      throw new ApplicationException('Project not found', 404);
    }

    if (project.owner.toString() !== userId.toString()) {
      throw new ApplicationException('Forbidden: You do not own this project', 403);
    }

    project.isArchived = true;
    await project.save();
    return { id: project._id, slug: project.slug, isArchived: true };
  }

  async addMilestone(slug, userId, milestoneData) {
    const project = await Project.findOne({ slug, isArchived: false });
    if (!project) {
      throw new ApplicationException('Project not found', 404);
    }

    if (project.owner.toString() !== userId.toString()) {
      throw new ApplicationException('Forbidden', 403);
    }

    project.milestones.push(milestoneData);
    await project.save();
    return project;
  }

  async updateMilestone(slug, milestoneId, userId, updateData) {
    const project = await Project.findOne({ slug, isArchived: false });
    if (!project) {
      throw new ApplicationException('Project not found', 404);
    }

    if (project.owner.toString() !== userId.toString()) {
      throw new ApplicationException('Forbidden', 403);
    }

    const milestone = project.milestones.id(milestoneId);
    if (!milestone) {
      throw new ApplicationException('Milestone not found', 404);
    }

    Object.assign(milestone, updateData);
    if (updateData.status === 'Completed' && !milestone.completedAt) {
      milestone.completedAt = new Date();
    }

    await project.save();
    return project;
  }

  async createProjectUpdate(slug, userId, updateData) {
    const project = await Project.findOne({ slug, isArchived: false });
    if (!project) {
      throw new ApplicationException('Project not found', 404);
    }

    const projectUpdate = await ProjectUpdate.create({
      ...updateData,
      project: project._id,
      author: userId,
    });

    return await projectUpdate.populate('author', 'id username displayName avatar');
  }

  async getProjectUpdates(slug) {
    const project = await Project.findOne({ slug, isArchived: false });
    if (!project) {
      throw new ApplicationException('Project not found', 404);
    }

    return await ProjectUpdate.find({ project: project._id })
      .populate('author', 'id username displayName avatar')
      .sort({ createdAt: -1 })
      .lean();
  }
}

export default new ProjectService();
