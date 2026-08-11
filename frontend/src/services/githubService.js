import apiClient from './apiClient';

export const getRepoStats = async (slug) => {
  const r = await apiClient.get(`/projects/${slug}/github/stats`);
  return r.data;
};

export const syncRepo = async (slug) => {
  const r = await apiClient.post(`/projects/${slug}/github/sync`);
  return r.data;
};

const githubService = { getRepoStats, syncRepo };
export default githubService;
