import { create } from 'zustand';
import projectService from '../services/projectService';

const useProjectStore = create((set, get) => ({
  projects: [],
  pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
  currentProject: null,
  currentUpdates: [],
  isLoading: false,
  error: null,

  fetchProjects: async (params = {}) => {
    set({ isLoading: true, error: null });
    try {
      const response = await projectService.getProjects(params);
      set({
        projects: response?.data?.projects || response?.projects || [],
        pagination: response?.data?.pagination || response?.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 },
        isLoading: false,
      });
    } catch (err) {
      set({ error: err.response?.data?.message || err.message, isLoading: false });
    }
  },

  fetchProjectBySlug: async (slug) => {
    set({ isLoading: true, error: null });
    try {
      const response = await projectService.getProjectBySlug(slug);
      set({ currentProject: response.data.project, isLoading: false });
      // Fetch updates as well
      get().fetchProjectUpdates(slug);
    } catch (err) {
      set({ error: err.response?.data?.message || err.message, isLoading: false });
    }
  },

  fetchProjectUpdates: async (slug) => {
    try {
      const response = await projectService.getProjectUpdates(slug);
      set({ currentUpdates: response.data.updates });
    } catch (err) {
      console.error('Failed to fetch updates:', err);
    }
  },

  createNewProject: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await projectService.createProject(data);
      const newProject = response.data.project;
      set((state) => ({
        projects: [newProject, ...state.projects],
        currentProject: newProject,
        isLoading: false,
      }));
      return newProject;
    } catch (err) {
      set({ error: err.response?.data?.message || err.message, isLoading: false });
      throw err;
    }
  },

  addNewMilestone: async (slug, data) => {
    try {
      const response = await projectService.addMilestone(slug, data);
      set({ currentProject: response.data.project });
    } catch (err) {
      throw err;
    }
  },

  addProjectUpdatePost: async (slug, data) => {
    try {
      const response = await projectService.createProjectUpdate(slug, data);
      set((state) => ({
        currentUpdates: [response.data.update, ...state.currentUpdates],
      }));
    } catch (err) {
      throw err;
    }
  },
}));

export default useProjectStore;
