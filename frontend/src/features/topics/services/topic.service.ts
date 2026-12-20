import api from "../../../lib/api";
import type { Topic, CreateTopicPayload } from "../../../types";


export const topicService = {
  
  async getTopics(): Promise<Topic[]> {
    const {data} = await api.get("/api/v1/user/topics"); 
    return data;
  },

 
  async createTopic(payload: CreateTopicPayload): Promise<Topic> {
    const response = await api.post("/api/v1/user/topics", payload);
    return response.data;
  },

  
  async deleteTopic(id: string): Promise<void> {
    await api.delete(`/api/v1/user/topics/${id}`);
  },
};
