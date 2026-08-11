import apiClient from './apiClient';

export const register = async (data) => {
  const response = await apiClient.post('/auth/register', data);
  return response.data;
};

export const login = async (data) => {
  const response = await apiClient.post('/auth/login', data);
  return response.data;
};

export const logout = async () => {
  const response = await apiClient.post('/auth/logout');
  return response.data;
};

export const refreshToken = async () => {
  const response = await apiClient.post('/auth/refresh');
  return response.data;
};

export const googleAuth = async (token) => {
  const response = await apiClient.post('/auth/google', { token });
  return response.data;
};

export const verifyEmail = async (token) => {
  const response = await apiClient.post('/auth/verify-email', { token });
  return response.data;
};

export const forgotPassword = async (email) => {
  const response = await apiClient.post('/auth/forgot-password', { email });
  return response.data;
};

export const resetPassword = async (data) => {
  const response = await apiClient.post('/auth/reset-password', data);
  return response.data;
};

export const changePassword = async (data) => {
  const response = await apiClient.post('/auth/change-password', data);
  return response.data;
};

export const getMe = async () => {
  const response = await apiClient.get('/auth/me');
  return response.data;
};

const authService = {
  register,
  login,
  logout,
  refreshToken,
  googleAuth,
  verifyEmail,
  forgotPassword,
  resetPassword,
  changePassword,
  getMe,
};

export default authService;
