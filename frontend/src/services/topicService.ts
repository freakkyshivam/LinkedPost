import api from "./api";
import type { Topic, CreateTopicPayload } from "../types";

// ──────────────────────────────────────────────
// Topic Service
// Handles CRUD operations for content topics
// ──────────────────────────────────────────────

export const topicService = {
  /**
   * Get all topics for the current user
   * Makes a GET request to: /api/user/topics
   */
  async getTopics(): Promise<Topic[]> {
    const response = await api.get("/user/topics");
    return response.data;
  },

  /**
   * Create a new topic
   * Makes a POST request to: /api/user/topics
   */
  async createTopic(payload: CreateTopicPayload): Promise<Topic> {
    const response = await api.post("/user/topics", payload);
    return response.data;
  },

  /**
   * Delete a topic by its ID
   * Makes a DELETE request to: /api/user/topics/:id
   */
  async deleteTopic(id: string): Promise<void> {
    await api.delete(`/user/topics/${id}`);
  },
};
