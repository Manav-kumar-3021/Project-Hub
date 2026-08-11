import Project from '../models/Project.js';
import RoadmapItem from '../models/RoadmapItem.js';
import { ApplicationException } from '../middlewares/errorHandler.js';

class RoadmapService {
  async getRoadmap(slug) {
    const project = await Project.findOne({ slug, isArchived: false });
    if (!project) {
      throw new ApplicationException('Project not found', 404);
    }

    const items = await RoadmapItem.find({ project: project._id }).sort({ startDate: 1 });
    
    // Seed default roadmap items if empty so the Gantt chart looks awesome instantly
    if (items.length === 0) {
      const defaultItems = [
        {
          project: project._id,
          title: 'Requirement Gathering & Architecture Design',
          startDate: new Date(Date.now() - 5 * 86400000),
          endDate: new Date(Date.now() + 2 * 86400000),
          status: 'Completed',
        },
        {
          project: project._id,
          title: 'Database Schema Setup & Beanie Parity',
          startDate: new Date(Date.now() - 1 * 86400000),
          endDate: new Date(Date.now() + 4 * 86400000),
          status: 'InProgress',
        },
        {
          project: project._id,
          title: 'Frontend Dashboard Integration',
          startDate: new Date(Date.now() + 3 * 86400000),
          endDate: new Date(Date.now() + 10 * 86400000),
          status: 'Todo',
        },
        {
          project: project._id,
          title: 'AI Summary Pipeline Integration',
          startDate: new Date(Date.now() + 7 * 86400000),
          endDate: new Date(Date.now() + 14 * 86400000),
          status: 'Todo',
        },
      ];
      return await RoadmapItem.insertMany(defaultItems);
    }

    return items;
  }

  async createRoadmapItem(slug, ownerId, data) {
    const project = await Project.findOne({ slug, isArchived: false });
    if (!project) {
      throw new ApplicationException('Project not found', 404);
    }

    // Only owner & collaborators can modify roadmap
    const isOwner = project.owner.toString() === ownerId.toString();
    const isCollaborator = project.collaborators.includes(ownerId);
    if (!isOwner && !isCollaborator) {
      throw new ApplicationException('Forbidden: Only project team members can modify the roadmap', 403);
    }

    const item = await RoadmapItem.create({
      project: project._id,
      title: data.title,
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
      status: data.status || 'Todo',
    });

    return item;
  }

  async updateRoadmapItem(slug, itemId, ownerId, data) {
    const project = await Project.findOne({ slug, isArchived: false });
    if (!project) {
      throw new ApplicationException('Project not found', 404);
    }

    const isOwner = project.owner.toString() === ownerId.toString();
    const isCollaborator = project.collaborators.includes(ownerId);
    if (!isOwner && !isCollaborator) {
      throw new ApplicationException('Forbidden: Only project team members can modify the roadmap', 403);
    }

    const item = await RoadmapItem.findOne({ _id: itemId, project: project._id });
    if (!item) {
      throw new ApplicationException('Roadmap item not found', 404);
    }

    const fields = ['title', 'startDate', 'endDate', 'status'];
    fields.forEach(field => {
      if (data[field] !== undefined) {
        if (field === 'startDate' || field === 'endDate') {
          item[field] = new Date(data[field]);
        } else {
          item[field] = data[field];
        }
      }
    });

    await item.save();
    return item;
  }
}

export default new RoadmapService();
