import apiClient from './apiClient';

export const getProjects = async (params) => {
  const response = await apiClient.get('/projects', { params });
  return response.data;
};

export const createProject = async (data) => {
  const response = await apiClient.post('/projects', data);
  return response.data;
};

export const getProjectBySlug = async (slug) => {
  const response = await apiClient.get(`/projects/${slug}`);
  return response.data;
};

export const updateProject = async (slug, data) => {
  const response = await apiClient.put(`/projects/${slug}`, data);
  return response.data;
};

export const archiveProject = async (slug) => {
  const response = await apiClient.delete(`/projects/${slug}`);
  return response.data;
};

export const addMilestone = async (slug, data) => {
  const response = await apiClient.post(`/projects/${slug}/milestones`, data);
  return response.data;
};

export const updateMilestone = async (slug, milestoneId, data) => {
  const response = await apiClient.put(`/projects/${slug}/milestones/${milestoneId}`, data);
  return response.data;
};

export const createProjectUpdate = async (slug, data) => {
  const response = await apiClient.post(`/projects/${slug}/updates`, data);
  return response.data;
};

export const getProjectUpdates = async (slug) => {
  const response = await apiClient.get(`/projects/${slug}/updates`);
  return response.data;
};

const projectService = {
  getProjects,
  createProject,
  getProjectBySlug,
  updateProject,
  archiveProject,
  addMilestone,
  updateMilestone,
  createProjectUpdate,
  getProjectUpdates,
};

export default projectService;
