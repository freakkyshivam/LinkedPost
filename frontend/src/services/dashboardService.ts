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
  totalPosts: number;
  postedPosts: number;
  failedPosts: number;
  topics: Topic[];
  schedules: TopicSchedule[];
}

export const dashboardService = {
  /**
   * Aggregate dashboard data from existing endpoints.
   * Fetches topics, schedules, and posts in parallel.
   */
  async getDashboardData(): Promise<DashboardData> {
    const [topicsRes, schedulesRes, postsRes] = await Promise.allSettled([
      api.get("/api/v1/user/topics"),
      api.get("/api/v1/user/schedule"),
      api.get("/api/v1/user/posts"),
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

    const posts: any[] =
      postsRes.status === "fulfilled" && Array.isArray(postsRes.value.data?.data)
        ? postsRes.value.data.data
        : [];

    return {
      totalTopics: topics.length,
      totalSchedules: schedules.length,
      activeSchedules: schedules.filter((s) => s.isActive).length,
      totalPosts: posts.length,
      postedPosts: posts.filter((p) => p.status === 'posted').length,
      failedPosts: posts.filter((p) => p.status === 'failed').length,
      topics,
      schedules,
    };
  },
};
