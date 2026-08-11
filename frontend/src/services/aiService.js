import apiClient from './apiClient';

export const generateSummary = async (slug) => {
  const r = await apiClient.post(`/ai/summarize/${slug}`);
  return r.data;
};

export const analyzeArchitecture = async (slug) => {
  const r = await apiClient.post(`/ai/analyze/${slug}`);
  return r.data;
};

export const askMentor = async (question, projectSlug = null) => {
  const r = await apiClient.post('/ai/mentor', { question, projectSlug });
  return r.data;
};

export const recommendStack = async (description, category) => {
  const r = await apiClient.post('/ai/recommend-stack', { description, category });
  return r.data;
};

export const getProjectAnalytics = async (slug) => {
  const r = await apiClient.get(`/analytics/projects/${slug}`);
  return r.data;
};

const aiService = { generateSummary, analyzeArchitecture, askMentor, recommendStack, getProjectAnalytics };
export default aiService;
