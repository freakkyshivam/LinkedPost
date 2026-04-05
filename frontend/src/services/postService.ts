import api from "./api";
import type { Post } from "../types";

 
export const postService = {
  
  async getPosts(): Promise<Post[]> {
    const {data} = await api.get("/api/user/posts");
    console.log(data);
    
    return data;
  },

  
  async getPost(id: string): Promise<Post> {
    const {data} = await api.get(`/api/user/posts/${id}`);
    return data;
  },
};
