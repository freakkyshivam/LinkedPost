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

// The refresh request itself must never enter the retry interceptor.
const sessionClient = axios.create({ baseURL: API_BASE_URL, withCredentials: true });
let refreshing: Promise<void> | undefined;

export async function withSessionLock<T>(task: () => Promise<T>): Promise<T> {
  return navigator.locks ? await navigator.locks.request("linkedpost-session", task) : await task();
}

async function restore() {
  // A different tab may already have rotated the shared HttpOnly cookies.
  try {
    await sessionClient.get("/api/v2/user/me");
    return;
  } catch (error) {
    if (!axios.isAxiosError(error) || error.response?.status !== 401) throw error;
  }
  try {
    await sessionClient.post("/api/v1/auth/refresh", {});
  } catch (error) {
    if (!axios.isAxiosError(error) || error.response?.status !== 401) throw error;
    // Browsers without Web Locks can lose a race to a sibling tab.
    await sessionClient.get("/api/v2/user/me");
  }
}

api.interceptors.response.use(response => response, async error => {
  const request = error.config;
  if (!request || request._retry || error.response?.status !== 401) throw error;
  const path = new URL(request.url, API_BASE_URL).pathname;
  if (/\/auth\/(login|refresh|logout|active-session|terminate-other|forgot-password|reset-password|2fa\/login)|\/posts\/review\//.test(path)) throw error;
  request._retry = true;
  try {
    refreshing ??= withSessionLock(restore).finally(() => { refreshing = undefined; });
    await refreshing;
  } catch (failure) {
    if (axios.isAxiosError(failure) && failure.response?.status === 401) {
      window.dispatchEvent(new Event("session-expired"));
    }
    throw failure;
  }
  return api(request);
});

export default api;
