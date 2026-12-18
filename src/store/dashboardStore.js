import { create } from "zustand";
import { getDashboard } from "../lib/api";

const useDashboardStore = create((set) => ({
  data: null,
  loading: false,
  error: null,

  fetchDashboard: async ({ silent = false } = {}) => {
    if (!silent) {
      set({ loading: true, error: null });
    }
    try {
      const data = await getDashboard();
      set({ data, loading: false, error: null });
      return data;
    } catch (err) {
      set({
        error: err.message || "Could not load dashboard.",
        loading: false,
      });
      return null;
    }
  },
}));

export default useDashboardStore;
