import apiClient from './apiClient';

export const getUserProfile = async (username) => {
  const r = await apiClient.get(`/users/${username}`);
  return r.data;
};

export const updateMyProfile = async (data) => {
  const r = await apiClient.put('/users/me', data);
  return r.data;
};

export const globalSearch = async (query) => {
  const r = await apiClient.get('/search', { params: { q: query } });
  return r.data;
};

export const inviteCollaborator = async (slug, username) => {
  const r = await apiClient.post(`/projects/${slug}/collaborators/invite`, { username });
  return r.data;
};

export const requestToJoin = async (slug) => {
  const r = await apiClient.post(`/projects/${slug}/collaborators/join`);
  return r.data;
};

export const processCollabRequest = async (slug, requestId, status) => {
  const r = await apiClient.patch(`/projects/${slug}/collaborators/${requestId}/status`, { status });
  return r.data;
};

const userService = {
  getUserProfile,
  updateMyProfile,
  globalSearch,
  inviteCollaborator,
  requestToJoin,
  processCollabRequest,
};

export default userService;
