import api from "./api";
import type { Post } from "../types";

 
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

  async publishPost(id: string): Promise<void> {
    await api.post(`/api/v1/user/posts/${id}/publish`);
  },

  async deletePost(id: string): Promise<void> {
    await api.delete(`/api/v1/user/posts/${id}`);
  },
};
