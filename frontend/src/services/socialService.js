import apiClient from './apiClient';

export const toggleFollow = async (slug) => {
  const response = await apiClient.post(`/projects/${slug}/follow`);
  return response.data;
};

export const toggleBookmark = async (slug) => {
  const response = await apiClient.post(`/projects/${slug}/bookmark`);
  return response.data;
};

export const addComment = async (slug, content) => {
  const response = await apiClient.post(`/projects/${slug}/comments`, { content });
  return response.data;
};

export const getComments = async (slug) => {
  const response = await apiClient.get(`/projects/${slug}/comments`);
  return response.data;
};

export const getNotifications = async () => {
  const response = await apiClient.get('/notifications');
  return response.data;
};

export const markNotificationRead = async (id) => {
  const response = await apiClient.patch(`/notifications/${id}/read`);
  return response.data;
};

const socialService = {
  toggleFollow,
  toggleBookmark,
  addComment,
  getComments,
  getNotifications,
  markNotificationRead,
};

export default socialService;
