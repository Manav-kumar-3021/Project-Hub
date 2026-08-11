import apiClient from './apiClient';

export const searchDevelopers = async ({ skills = '', page = 1 } = {}) => {
  const r = await apiClient.get('/recruiter/search', { params: { skills, page } });
  return r.data;
};

const recruiterService = { searchDevelopers };
export default recruiterService;
