import projectService from '../services/project.service.js';
import { sendSuccess } from '../utils/response.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';

class ProjectController {
  createProject = asyncHandler(async (req, res) => {
    const project = await projectService.createProject(req.user.id, req.body);
    return sendSuccess(res, 'Project created successfully.', { project }, 201);
  });

  getProjects = asyncHandler(async (req, res) => {
    const result = await projectService.getProjects(req.query);
    return sendSuccess(res, 'Projects retrieved successfully.', result);
  });

  getProjectBySlug = asyncHandler(async (req, res) => {
    const project = await projectService.getProjectBySlug(req.params.slug);
    return sendSuccess(res, 'Project details retrieved.', { project });
  });

  updateProject = asyncHandler(async (req, res) => {
    const project = await projectService.updateProject(req.params.slug, req.user.id, req.body);
    return sendSuccess(res, 'Project updated successfully.', { project });
  });

  archiveProject = asyncHandler(async (req, res) => {
    const result = await projectService.archiveProject(req.params.slug, req.user.id);
    return sendSuccess(res, 'Project archived successfully.', result);
  });

  addMilestone = asyncHandler(async (req, res) => {
    const project = await projectService.addMilestone(req.params.slug, req.user.id, req.body);
    return sendSuccess(res, 'Milestone added successfully.', { project }, 201);
  });

  updateMilestone = asyncHandler(async (req, res) => {
    const project = await projectService.updateMilestone(
      req.params.slug,
      req.params.milestoneId,
      req.user.id,
      req.body
    );
    return sendSuccess(res, 'Milestone updated successfully.', { project });
  });

  createProjectUpdate = asyncHandler(async (req, res) => {
    const update = await projectService.createProjectUpdate(req.params.slug, req.user.id, req.body);
    return sendSuccess(res, 'Project update posted successfully.', { update }, 201);
  });

  getProjectUpdates = asyncHandler(async (req, res) => {
    const updates = await projectService.getProjectUpdates(req.params.slug);
    return sendSuccess(res, 'Project updates retrieved successfully.', { updates });
  });
}

export default new ProjectController();
