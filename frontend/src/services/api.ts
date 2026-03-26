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
    const originalRequest = error.config;

    if (error.response) {
      const status = error.response.status;
      const message = error.response.data?.message || "Something went wrong";

      if (status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;

        try {
          // ✅ explicitly call with full path and credentials
          await api.post('/auth/refresh', {}, { withCredentials: true });
          
          // ✅ small delay to ensure cookie is set before retry
          await new Promise((resolve) => setTimeout(resolve, 100));
          
          return api(originalRequest);
        } catch (refreshError) {
          window.location.href = '/login';
          return;
        }
      }

      throw new Error(message);
    }

    throw new Error("Network error — please check your connection");
  }
);

export default api;