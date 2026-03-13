import api from "./api";
import type { APIKeys, CreateAPIKeysPayload, UpdateAPIKeysPayload } from "../types";

// ──────────────────────────────────────────────
// Key Service
// Handles API keys (LinkedIn key, AI provider key)
// ──────────────────────────────────────────────

export const keyService = {
  /**
   * Get the user's saved API keys
   * Makes a GET request to: /api/user/keys
   */
  async getKeys(): Promise<APIKeys> {
    const response = await api.get("/user/keys");
    return response.data;
  },

  /**
   * Save new API keys for the first time
   * Makes a POST request to: /api/user/keys
   */
  async createKeys(payload: CreateAPIKeysPayload): Promise<APIKeys> {
    const response = await api.post("/user/keys", payload);
    return response.data;
  },

  /**
   * Update existing API keys
   * Makes a PATCH request to: /api/user/keys
   */
  async updateKeys(payload: UpdateAPIKeysPayload): Promise<APIKeys> {
    const response = await api.patch("/user/keys", payload);
    return response.data;
  },
};
