import api from "./api";
import type { Post } from "../types";

export interface CreateManualPostPayload {
  content: string;
  topicId?: string;
}


export const postService = {
  
  async getPosts(page: number, setTotalPages: (totalPages: number) => void): Promise<Post[]> {
    const { data } = await api.get(`/api/v1/user/posts?page=${page}`);
    const posts = data?.data || [];
    setTotalPages(data.totalPages)
    return posts.map((p: any) => ({
      id: p.id,
      content: p.content,
      status: p.status,
      topicId: p.topic_id,
      topicName: p.topic_name,
      createdAt: p.created_at,
      postedAt: p.posted_at,
    }));
  },

  async getPost(id: string): Promise<Post> {
    const { data } = await api.get(`/api/v1/user/posts/${id}`);
    const p = data?.data;

    return {
      id: p.id,
      content: p.content,
      status: p.status,
      topicId: p.topic_id,
      topicName: p.topic_name,
      createdAt: p.created_at,
      postedAt: p.posted_at,
    };
  },

  async createManualPost(payload: CreateManualPostPayload): Promise<Post> {
    const { data } = await api.post('/api/v1/user/posts', payload);
    const p = data?.data ?? data;
    return {
      id: p.id,
      content: p.content,
      status: p.status,
      topicId: p.topic_id,
      topicName: p.topic_name,
      createdAt: p.created_at,
      postedAt: p.posted_at,
    };
  },

  async publishPost(id: string): Promise<void> {
    await api.post(`/api/v1/user/posts/${id}/publish`);
  },

  async generatePost(topicId: string): Promise<string> {
    const { data } = await api.post(`/api/v1/user/posts/generate`, { topicId });
    return data?.data?.content ?? data?.content ?? '';
  },

  async deletePost(id: string): Promise<void> {
    await api.delete(`/api/v1/user/posts/${id}`);
  },
};
