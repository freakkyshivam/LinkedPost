import api from "../../../lib/api";
import type { APIKeys, CreateAPIKeysPayload } from "../../../types";
 

export const keyService = {
 
  async getKeys(): Promise<APIKeys> {
    const {data} = await api.get("/api/v1/user/keys");
    return data.data;
  },

 
  async models(payload: CreateAPIKeysPayload): Promise<string[]> {
    const { data } = await api.post("/api/v1/user/keys/models", payload);
    return data.data.models;
  },

  async saveKeys(payload: CreateAPIKeysPayload): Promise<void> {
    await api.post("/api/v1/user/keys", payload);
  },
};
