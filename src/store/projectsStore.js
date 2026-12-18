import { create } from "zustand";
import { listProjects } from "../lib/api";
import { normalizeProjectData, sortProjects } from "../lib/projectCatalog";

export const normalizeProject = normalizeProjectData;

const useProjectsStore = create((set) => ({
  projects: [],
  loading: false,
  error: null,

  fetchProjects: async () => {
    set({ loading: true, error: null });
    try {
      const data = await listProjects();

      const list = Array.isArray(data)
        ? data
        : Array.isArray(data?.projects)
        ? data.projects
        : [];

      if (list.length === 0) {
        set({
          projects: [],
          loading: false,
          error: "No projects available in the database yet. Please check back later.",
        });
        return;
      }

      set({ projects: sortProjects(list.map(normalizeProject), "Beginner First"), loading: false });
    } catch (err) {
      set({
        loading: false,
        error: err.message || "There was a problem loading projects. Please try again.",
      });
    }
  },
}));

export default useProjectsStore;