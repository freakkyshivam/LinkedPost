import 'express-session';

declare module 'express-session' {
  interface SessionData {
    oauthState?: string;
    user: any;
    accessToken: string;
    refreshToken: string;
    pendingUserId?: string;
    twoFactorUserId?: string;
    conflict?: { userId: string; started: number };
    twoFactorSecret ?: string
  }
}