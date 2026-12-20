import api from "../../../lib/api";
import type { Post } from "../../../types";

export interface CreateManualPostPayload {
  content: string;
  topicId?: string;
  scheduleAt?: string;
}


const resolvePostContent = (p: any): string => {
  const status = p.status;
  if (status === 'published' || status === 'posted') {
    return p.published_content || p.edited_content || p.generated_content || p.final_content || p.content || '';
  }
  return p.edited_content || p.generated_content || p.final_content || p.content || '';
};

export const postService = {
  
  async getPosts(page: number, setTotalPages: (totalPages: number) => void): Promise<Post[]> {
    const { data } = await api.get(`/api/v2/posts?page=${page}`);
    const posts = data?.result || data?.data || [];
    
    // Calculate total pages dynamically based on page size
    const limit = 10;
    const hasNext = posts.length === limit;
    setTotalPages(hasNext ? page + 1 : page);

    return posts.map((p: any) => ({
      id: p.id,
      content: resolvePostContent(p),
      status: p.status,
      topicId: p.topic_id,
      topicName: p.topic_name || 'Personal Brand',
      createdAt: p.created_at,
      postedAt: p.published_at || p.posted_at,
      scheduledAt: p.schedule_at || p.schedule_time,
      images: p.images || [],
      linkedinPostUrn: p.linkedin_post_urn,
    }));
  },

  async getPost(id: string): Promise<Post> {
    const { data } = await api.get(`/api/v2/posts/${id}`);
    const p = data?.result || data?.data || data;

    return {
      id: p.id,
      content: resolvePostContent(p),
      status: p.status,
      topicId: p.topic_id,
      topicName: p.topic_name || 'Personal Brand',
      createdAt: p.created_at,
      postedAt: p.published_at || p.posted_at,
      scheduledAt: p.schedule_at || p.schedule_time,
      images: p.images || [],
      linkedinPostUrn: p.linkedin_post_urn,
    };
  },

  async createManualPost(payload: CreateManualPostPayload): Promise<Post> {
    const { data } = await api.post('/api/v2/posts', {
      content: payload.content,
      topicId: payload.topicId,
      schedule_at: payload.scheduleAt,
    });
    const p = data?.result || data?.data || data;
    return {
      id: p.id,
      content: resolvePostContent(p),
      status: p.status,
      topicId: p.topic_id,
      topicName: p.topic_name || 'Personal Brand',
      createdAt: p.created_at,
      postedAt: p.published_at || p.posted_at,
      scheduledAt: p.schedule_at || p.schedule_time,
      images: p.images || [],
      linkedinPostUrn: p.linkedin_post_urn,
    };
  },

  async publishPost(id: string): Promise<void> {
    await api.post(`/api/v2/posts/${id}/publish`);
  },

  async generatePost(topicId?: string): Promise<string> {
    const { data } = await api.post(`/api/v2/posts/generate`, topicId ? { topicId } : {});
    return data?.data?.final_content || data?.data?.generated_content || data?.data?.content || data?.content || '';
  },

  async deletePost(id: string): Promise<void> {
    await api.delete(`/api/v2/posts/${id}`);
  },

  async archivePost(id: string): Promise<void> {
    await api.post(`/api/v2/posts/${id}/archive`);
  },

  async unarchivePost(id: string): Promise<void> {
    await api.post(`/api/v2/posts/${id}/unarchive`);
  },

  async sendReviewEmail(id: string): Promise<void> {
    await api.post(`/api/v2/posts/${id}/review-email`);
  },

  async reviewPost(id: string, editedContent: string): Promise<void> {
    await api.patch(`/api/v2/posts/${id}/review`, { edited_content: editedContent });
  },
};
