 
import api from "./api";
import axios from "axios";

export interface ScalekitUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: string;
}

export const scalekitAuth = {

   
 redirectToLogin() {
   
  window.location.href = `${import.meta.env.VITE_API_BASE_URL}/auth/login`;
  
},

redirectToRegister() {
  window.location.href = `${import.meta.env.VITE_API_BASE_URL}/auth/register`;
},
 
  async getSession(): Promise<ScalekitUser | null> {
    try {
      const response = await api.get("/api/me", {
        withCredentials: true,  
      });
      return response.data.user;
    } catch {
      return null;
    }
  },

 
  async logout(): Promise<void> {
    await api.get("/auth/logout", {
      withCredentials: true,  
    });
    window.location.href = "/"; // redirect after logout
  },

   
  async isAuthenticated(): Promise<boolean> {
    const user = await this.getSession();
    return user !== null;
  },
};