import api from "../../../lib/api";
import type { Topic, TopicSchedule, Post, APIKeys } from "../../../types";

// ──────────────────────────────────────────────
// Dashboard Service
// Aggregates stats from existing backend endpoints
// since there is no dedicated /dashboard/stats endpoint
// ──────────────────────────────────────────────

export interface DashboardData {
  totalTopics: number;
  activeTopics: number;
  totalSchedules: number;
  activeSchedules: number;
  totalPosts: number;
  postedPosts: number;
  failedPosts: number;
  topics: Topic[];
  schedules: TopicSchedule[];
  recentPosts: Post[];
  apiKeys: APIKeys | null;
  userSchedule?: {
    id: string;
    user_id: string;
    frequency: string;
    hour: number;
    minute: number;
    timezone: string;
    is_active: boolean;
    last_run_at: string | null;
    next_run_at: string | null;
  } | null;
}

function isTopicExpired(expiryDateStr: string): boolean {
  if (!expiryDateStr) return false;
  const expiry = new Date(expiryDateStr);
  const now = new Date();
  expiry.setHours(23, 59, 59, 999);
  return expiry.getTime() < now.getTime();
}

const IS_V2 = true;

export const dashboardService = {
  /**
   * Aggregate dashboard data from existing endpoints.
   * Fetches topics, schedules, posts, and keys in parallel.
   */
  async getDashboardData(): Promise<DashboardData & { draftPosts?: number }> {
    if (IS_V2) {
      let allPosts: any[] = [];
      let page = 1;
      let hasMore = true;
      let keysRes: any = null;
      let scheduleRes: any = null;

      try {
        // Fetch keys, page 1 of posts, and user schedule
        const [postsResResult, keysResResult, scheduleResResult] = await Promise.allSettled([
          api.get(`/api/v2/posts?page=${page}`),
          api.get("/api/v1/user/keys"),
          api.get("/api/v2/user/schedule"),
        ]);

        if (keysResResult.status === "fulfilled") {
          keysRes = keysResResult.value;
        }

        if (scheduleResResult.status === "fulfilled") {
          scheduleRes = scheduleResResult.value;
        }

        if (postsResResult.status === "fulfilled") {
          const firstPagePosts = postsResResult.value.data?.result || postsResResult.value.data?.data || [];
          allPosts = allPosts.concat(firstPagePosts);
          if (firstPagePosts.length < 10) {
            hasMore = false;
          } else {
            page++;
          }
        } else {
          hasMore = false;
        }
      } catch (err) {
        console.error("Dashboard page 1 load error:", err);
        hasMore = false;
      }

      // Fetch subsequent pages if page 1 had exactly 10 posts (meaning there could be more)
      while (hasMore && page <= 5) {
        try {
          const res = await api.get(`/api/v2/posts?page=${page}`);
          const pagePosts = res.data?.result || res.data?.data || [];
          allPosts = allPosts.concat(pagePosts);
          if (pagePosts.length < 10) {
            hasMore = false;
          } else {
            page++;
          }
        } catch (err) {
          console.error(`Dashboard page ${page} load error:`, err);
          hasMore = false;
        }
      }

      const resolvePostContent = (p: any): string => {
        const status = p.status;
        if (status === 'published' || status === 'posted') {
          return p.published_content || p.edited_content || p.generated_content || p.final_content || p.content || '';
        }
        return p.edited_content || p.generated_content || p.final_content || p.content || '';
      };

      const recentPosts: Post[] = allPosts.slice(0, 4).map((p: any) => ({
        id: p.id,
        topicId: p.topic_id,
        topicName: p.topic_name || 'Personal Brand',
        content: resolvePostContent(p),
        status: p.status,
        createdAt: p.created_at,
        postedAt: p.published_at || p.posted_at,
        scheduledAt: p.schedule_at || p.schedule_time,
      }));

      const apiKeys: APIKeys | null =
        keysRes?.data?.data
          ? keysRes.data.data
          : null;

      const userSchedule = scheduleRes?.data?.result || scheduleRes?.data?.data || null;

      return {
        totalTopics: 0,
        activeTopics: 0,
        totalSchedules: 0,
        activeSchedules: 0,
        totalPosts: allPosts.length,
        postedPosts: allPosts.filter((p) => p.status === 'published' || p.status === 'posted').length,
        failedPosts: allPosts.filter((p) => p.status === 'failed').length,
        draftPosts: allPosts.filter((p) => p.status === 'draft' || p.status === 'pending').length,
        topics: [],
        schedules: [],
        recentPosts,
        apiKeys,
        userSchedule,
      };
    }

    const [topicsRes, schedulesRes, postsRes, keysRes] = await Promise.allSettled([
      api.get("/api/v1/user/topics"),
      api.get("/api/v1/user/schedule"),
      api.get("/api/v1/user/posts"),
      api.get("/api/v1/user/keys"),
    ]);

    const topics: Topic[] =
      topicsRes.status === "fulfilled"
        ? Array.isArray(topicsRes.value.data)
          ? topicsRes.value.data
          : []
        : [];

    const activeTopics = topics.filter(t => !isTopicExpired(t.expiry_till)).length;

    const schedules: TopicSchedule[] =
      schedulesRes.status === "fulfilled" && schedulesRes.value.data?.results
        ? schedulesRes.value.data.results
        : [];

    // Paginated posts data
    const firstPagePosts: any[] =
      postsRes.status === "fulfilled" && Array.isArray(postsRes.value.data?.data)
        ? postsRes.value.data.data
        : [];

    const totalPages: number =
      postsRes.status === "fulfilled" && typeof postsRes.value.data?.totalPages === "number"
        ? postsRes.value.data.totalPages
        : 1;

    let allPosts = [...firstPagePosts];

    if (totalPages > 1) {
      const remainingPageRequests = [];
      for (let p = 2; p <= totalPages; p++) {
        remainingPageRequests.push(api.get(`/api/v1/user/posts?page=${p}`));
      }
      const settledRemaining = await Promise.allSettled(remainingPageRequests);
      settledRemaining.forEach((res) => {
        if (res.status === "fulfilled" && Array.isArray(res.value.data?.data)) {
          allPosts = allPosts.concat(res.value.data.data);
        }
      });
    }

    const recentPosts: Post[] = allPosts.slice(0, 4).map((p: any) => ({
      id: p.id,
      topicId: p.topic_id,
      topicName: p.topic_name,
      content: p.content,
      status: p.status,
      createdAt: p.created_at,
      postedAt: p.posted_at,
    }));

    const apiKeys: APIKeys | null =
      keysRes.status === "fulfilled" && keysRes.value.data?.data
        ? keysRes.value.data.data
        : null;

    return {
      totalTopics: topics.length,
      activeTopics,
      totalSchedules: schedules.length,
      activeSchedules: schedules.filter((s) => s.isActive).length,
      totalPosts: allPosts.length,
      postedPosts: allPosts.filter((p) => p.status === 'posted').length,
      failedPosts: allPosts.filter((p) => p.status === 'failed').length,
      topics,
      schedules,
      recentPosts,
      apiKeys,
    };
  },
};
