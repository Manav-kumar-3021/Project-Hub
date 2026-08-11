import apiClient from './apiClient';

export const getRoadmap = async (slug) => {
  const r = await apiClient.get(`/projects/${slug}/roadmap`);
  return r.data;
};

export const createRoadmapItem = async (slug, itemData) => {
  const r = await apiClient.post(`/projects/${slug}/roadmap`, itemData);
  return r.data;
};

export const updateRoadmapItem = async (slug, itemId, itemData) => {
  const r = await apiClient.put(`/projects/${slug}/roadmap/${itemId}`, itemData);
  return r.data;
};

const roadmapService = { getRoadmap, createRoadmapItem, updateRoadmapItem };
export default roadmapService;
