import api from "./api";
import type { DashboardStats } from "../types";

// ──────────────────────────────────────────────
// Dashboard Service
// Fetches stats for the dashboard page
// ──────────────────────────────────────────────

export const dashboardService = {
  /**
   * Get dashboard stats (total topics, total posts, etc.)
   * Makes a GET request to: /api/user/dashboard/stats
   */
  async getStats(): Promise<DashboardStats> {
    const response = await api.get("/user/dashboard/stats");
    return response.data;
  },
};
