import api from "./api";
import type { Topic, TopicSchedule } from "../types";

// ──────────────────────────────────────────────
// Dashboard Service
// Aggregates stats from existing backend endpoints
// since there is no dedicated /dashboard/stats endpoint
// ──────────────────────────────────────────────

export interface DashboardData {
  totalTopics: number;
  totalSchedules: number;
  activeSchedules: number;
  topics: Topic[];
  schedules: TopicSchedule[];
}

export const dashboardService = {
  /**
   * Aggregate dashboard data from existing endpoints.
   * Fetches topics and schedules in parallel.
   */
  async getDashboardData(): Promise<DashboardData> {
    const [topicsRes, schedulesRes] = await Promise.allSettled([
      api.get("/api/user/topics"),
      api.get("/api/user/schedule"),
    ]);

    const topics: Topic[] =
      topicsRes.status === "fulfilled"
        ? Array.isArray(topicsRes.value.data)
          ? topicsRes.value.data
          : []
        : [];

    const schedules: TopicSchedule[] =
      schedulesRes.status === "fulfilled" && schedulesRes.value.data?.results
        ? schedulesRes.value.data.results
        : [];

    return {
      totalTopics: topics.length,
      totalSchedules: schedules.length,
      activeSchedules: schedules.filter((s) => s.isActive).length,
      topics,
      schedules,
    };
  },
};
