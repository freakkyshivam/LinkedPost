import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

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

let isRefreshing = false;
let queue: Array<{ resolve: Function; reject: Function }> = [];

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (error.response) {
      const status = error.response.status;
      const message = error.response.data?.message || "Something went wrong";

      if (status === 401 && !originalRequest._retry) {
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            queue.push({ resolve, reject });
          })
            .then(() => api(originalRequest))
            .catch((err) => Promise.reject(err));
        }

        originalRequest._retry = true;
        isRefreshing = true;
        try {
          await api.post("/api/v1/auth/refresh", {}, { withCredentials: true });

          isRefreshing = false;
          queue.forEach(({ resolve }) => resolve());
          queue = [];

          console.log("Token rotated");
          return api(originalRequest);
        } catch (refreshError) {
          isRefreshing = false;
          queue.forEach(({ reject }) => reject(refreshError));
          queue = [];
          if (window.location.pathname !== "/login" && window.location.pathname !== "/") {
            window.location.href = "/login";
          }
          
          return Promise.reject(refreshError);
        }
      }

      throw new Error(message);
    }

    throw new Error("Network error — please check your connection");
  },
);

export default api;
