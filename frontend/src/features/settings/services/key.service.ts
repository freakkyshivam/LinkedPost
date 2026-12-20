import api from "../../../lib/api";
import type { APIKeys, CreateAPIKeysPayload, UpdateAPIKeysPayload } from "../../../types";
 

export const keyService = {
 
  async getKeys(): Promise<APIKeys> {
    const {data} = await api.get("/api/v1/user/keys");
    return data.data;
  },

 
  async saveKeys(payload: CreateAPIKeysPayload): Promise<APIKeys> {
 
    
    const response = await api.post("/api/v1/user/keys", payload);
     
    return response.data;
  },


};
