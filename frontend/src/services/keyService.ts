import api from "./api";
import type { APIKeys, CreateAPIKeysPayload, UpdateAPIKeysPayload } from "../types";
 

export const keyService = {
 
  async getKeys(): Promise<APIKeys> {
    const response = await api.get("/user/keys");
    return response.data;
  },

 
  async createKeys(payload: CreateAPIKeysPayload): Promise<APIKeys> {
    const response = await api.post("/user/keys", payload);
    return response.data;
  },

  
  async updateKeys(payload: UpdateAPIKeysPayload): Promise<APIKeys> {
    const response = await api.patch("/user/keys", payload);
    return response.data;
  },
};
