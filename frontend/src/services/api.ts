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

/**
 * Extract a human-readable error message from an axios error.
 * Priority: response.data.msg → response.data.message → fallback string.
 */
export function extractErrorMessage(
  err: unknown,
  fallback = "Something went wrong. Please try again."
): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data;
    return data?.msg || data?.message || fallback;
  }
  if (err instanceof Error) return err.message || fallback;
  return fallback;
}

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

      // Re-throw the original axios error so catch blocks can read
      // err.response.data.msg (or any other field) directly.
      return Promise.reject(error);
    }

    return Promise.reject(new Error("Network error — please check your connection"));
  },
);

export default api;

