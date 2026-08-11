import { create } from 'zustand';
import { login as loginApi, register as registerApi, logout as logoutApi, getMe as getMeApi, googleAuth as googleAuthApi } from '../services/authService';

const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  setUser: (user) => set({ user, isAuthenticated: !!user }),
  clearUser: () => set({ user: null, isAuthenticated: false }),
  setLoading: (isLoading) => set({ isLoading }),

  initAuth: async () => {
    try {
      const response = await getMeApi();
      if (response && response.data) {
        const userData = response.data.user || response.data;
        set({ user: userData, isAuthenticated: true });
      }
    } catch (error) {
      set({ user: null, isAuthenticated: false });
    } finally {
      set({ isLoading: false });
    }
  },

  login: async (data) => {
    const response = await loginApi(data);
    const { user, accessToken } = response.data;
    if (accessToken) localStorage.setItem('accessToken', accessToken);
    set({ user, isAuthenticated: true });
    return response;
  },

  register: async (data) => {
    const response = await registerApi(data);
    const { user, accessToken } = response.data;
    if (accessToken) localStorage.setItem('accessToken', accessToken);
    set({ user, isAuthenticated: true });
    return response;
  },

  logout: async () => {
    try {
      await logoutApi();
    } catch (error) {
      // Continue with local logout even if API fails
    } finally {
      localStorage.removeItem('accessToken');
      set({ user: null, isAuthenticated: false });
    }
  },

  googleLogin: async (token) => {
    const response = await googleAuthApi(token);
    const { user, accessToken } = response.data;
    if (accessToken) localStorage.setItem('accessToken', accessToken);
    set({ user, isAuthenticated: true });
    return response;
  }
}));

export default useAuthStore;
