import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,  
});

 
api.interceptors.request.use((config) => {
 
  return config;
});

 
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    if (error.response) {
      const status = error.response.status;
      const message = error.response.data?.message || "Something went wrong";

     
      if (status === 401) {
        window.location.href = `${import.meta.env.VITE_API_BASE_URL}/auth/login`;
        return;  
      }

      throw new Error(message);
    }

    throw new Error("Network error — please check your connection");
  }
);

export default api;