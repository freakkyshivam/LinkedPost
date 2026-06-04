import 'express-session';

declare module 'express-session' {
  interface SessionData {
    oauthState?: string;
    user: any;
    accessToken: string;
    refreshToken: string;
    pendingUserId?: string;
    twoFactorSecret ?: string
  }
}