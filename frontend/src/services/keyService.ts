import api from "./api";
import type { APIKeys, CreateAPIKeysPayload, UpdateAPIKeysPayload } from "../types";
 

export const keyService = {
 
  async getKeys(): Promise<APIKeys> {
    const response = await api.get("/api/user/keys");
    return response.data.result;
  },

 
  async createKeys(payload: CreateAPIKeysPayload): Promise<APIKeys> {
    console.log(payload);
    
    const response = await api.post("/api/user/keys", payload);
     
    return response.data;
  },

  
  async updateKeys(payload: UpdateAPIKeysPayload): Promise<APIKeys> {
    const response = await api.patch(`/api/user/keys`, payload);
    return response.data;
  },
};
