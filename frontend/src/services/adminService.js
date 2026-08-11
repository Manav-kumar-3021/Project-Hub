import apiClient from './apiClient';

export const getAdminStats = async () => {
  const r = await apiClient.get('/admin/stats');
  return r.data;
};

export const moderateProject = async (slug, action) => {
  const r = await apiClient.patch(`/admin/projects/${slug}/moderation`, { action });
  return r.data;
};

const adminService = { getAdminStats, moderateProject };
export default adminService;
