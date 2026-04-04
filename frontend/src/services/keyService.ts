import api from "./api";
import type { APIKeys, CreateAPIKeysPayload, UpdateAPIKeysPayload } from "../types";
 

export const keyService = {
 
  async getKeys(): Promise<APIKeys> {
    const {data} = await api.get("/api/user/keys");
    return data.data;
  },

 
  async saveKeys(payload: CreateAPIKeysPayload): Promise<APIKeys> {
 
    
    const response = await api.post("/api/user/keys", payload);
     
    return response.data;
  },


};
