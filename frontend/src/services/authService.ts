import axios from "axios";
import api from "./api";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: string;
}

export const authService = {
  /** Redirect to Google OAuth consent screen */
  redirectToGoogle() {
    window.location.href = `${API_BASE}/api/auth/google`;
  },

  /** Redirect to LinkedIn OAuth consent screen */
  redirectToLinkedIn() {
    window.location.href = `${API_BASE}/api/auth/linkedin`;
  },

  /**
   * Check current session — uses raw axios (NOT the api instance) to avoid
   * the 401 interceptor that would trigger an infinite redirect loop for
   * unauthenticated users.
   */
  async getSession(): Promise<AuthUser | null> {
    try {
      const { data } = await axios.get(`${API_BASE}/api/user/me`, {
        withCredentials: true,
      });
      return data?.user ?? null;
    } catch {
      return null;
    }
  },

  async logout(): Promise<void> {
    await api.get("/api/auth/logout", { withCredentials: true });
    window.location.href = "/";
  },

  async isAuthenticated(): Promise<boolean> {
    const user = await this.getSession();
    return user !== null;
  },
};
