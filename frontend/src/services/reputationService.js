import apiClient from './apiClient';

export const getReputation = async (username) => {
  const r = await apiClient.get(`/users/${username}/reputation`);
  return r.data;
};

const reputationService = { getReputation };
export default reputationService;
