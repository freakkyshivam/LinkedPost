import { google } from "googleapis";
import { env } from "../../../config/env.js";
import logger from "../../../shared/logger/logger.js";

export const oauthClient = new google.auth.OAuth2({
  client_id: env.GOOGLE_CLIENT_ID!,
  client_secret: env.GOOGLE_CLIENT_SECRET!,
  redirectUri: env.GOOGLE_REDIRECT_URI!,
});

export const scopes = ["openid", "profile", "email"];

export const getGoogleUser = async (code : string)=>{
  try {
      const { tokens } = await oauthClient.getToken(code);
      oauthClient.setCredentials(tokens);

      const oauth2 = google.oauth2({ version: "v2", auth: oauthClient });
      const { data } = await oauth2.userinfo.get();

      logger.info({ module: "auth", strategy: "google", action: "getGoogleUser" }, "fetched google user profile");
      return data;
  } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      logger.error({ module: "auth", strategy: "google", action: "getGoogleUser", err: err.message, stack: err.stack }, "failed to fetch google user profile");
      throw error;
  }
}