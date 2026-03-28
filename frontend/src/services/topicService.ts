import api from "./api";
import type { Topic, CreateTopicPayload } from "../types";


export const topicService = {
  
  async getTopics(): Promise<Topic[]> {
    const {data} = await api.get("/api/user/topics");
    console.log(data);
    
    return data;
  },

 
  async createTopic(payload: CreateTopicPayload): Promise<Topic> {
    const response = await api.post("/api/user/topics", payload);
    return response.data;
  },

  
  async deleteTopic(id: string): Promise<void> {
    await api.delete(`/api/user/topics/${id}`);
  },
};
