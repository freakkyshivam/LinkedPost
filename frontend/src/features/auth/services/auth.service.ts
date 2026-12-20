 
import axios from 'axios';
import api, { extractErrorMessage } from "../../../lib/api";
import { session } from "@/types";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: string;
  isLinkedInConnected?: boolean;
  hasApiKeys?: boolean;
  twoFactorEnabled?: boolean;
  hasPassword?: boolean;
  is_user_persona?: false | {
    role: string;
    focus: string;
    goal: string;
  };
  is_user_profile?: false | {
    role: string;
    focus: string;
    goal: string;
  };
}

export const authService = {
  /** Redirect to Google OAuth consent screen */
  redirectToGoogle() {
    window.location.href = `${API_BASE}/api/v2/auth/google`;
  },

  /** Redirect to LinkedIn OAuth consent screen */
  redirectToLinkedIn() {
    window.location.href = `${API_BASE}/api/v1/auth/linkedin`;
  },

  /** Redirect to LinkedIn Connect screen */
  redirectToLinkedInConnect() {
    window.location.href = `${API_BASE}/api/v1/auth/linkedin/connect`;
  },

  /**
   * Check current session — uses raw axios (NOT the api instance) to avoid
   * the 401 interceptor that would trigger an infinite redirect loop for
   * unauthenticated users.
   */
  async getSession(): Promise<AuthUser | null> {
    try {
      const { data } = await axios.get(`${API_BASE}/api/v2/user/me`, {
        withCredentials: true,
      });
      console.log(data);
      
      return data?.data ?? null;
    } catch (err) {
      console.error(extractErrorMessage(err, 'Failed to get session'));
      return null;
    }
  },

  async logout(): Promise<void> {
    await api.get("/api/v1/auth/logout", { withCredentials: true });
    window.location.href = "/";
  },

  async isAuthenticated(): Promise<boolean> {
    const user = await this.getSession();
    return user !== null;
  },

  async getActiveSession() : Promise<session | null> {
    try {
      const {data} = await api.get('/api/v1/auth/active-session',{withCredentials : true});
     
      
      return data.data;
    } catch (error) {
      console.error(extractErrorMessage(error, 'Failed to get active session'));
      return null;
    }
  },

  async terminateOtherSession(){
    try {
      const {data} = await api.post('/api/v1/auth/terminate-other',{}, {withCredentials : true});
    } catch (error) {
      console.error(extractErrorMessage(error, 'Failed to terminate other session'));
      throw error;
    }
  },

  /**
   * Sign in with email + password.
   * Calls POST /api/v2/auth/login — backend returns { success, data: AuthUser }
   * On 2FA required, backend redirects to /auth/2fa/verify (same as Google flow).
   */
  async loginWithEmail(
    email: string,
    password: string
  ): Promise<{ success: boolean; data?: AuthUser; msg?: string,isActiveSession?:boolean, is2Fa?:boolean }> {
    const { data } = await api.post(
      '/api/v2/auth/login',
      { email, password },
      { withCredentials: true }
    );
    return data;
  },
};
