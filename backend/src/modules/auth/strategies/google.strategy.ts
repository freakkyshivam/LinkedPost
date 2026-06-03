import { google } from "googleapis";
import { env } from "../../../config/env.js";

export const oauthClient = new google.auth.OAuth2({
  client_id: env.GOOGLE_CLIENT_ID!,
  client_secret: env.GOOGLE_CLIENT_SECRET!,
  redirectUri: env.GOOGLE_REDIRECT_URI!,
});

export const scopes = ["openid", "profile", "email"];

export const getGoogleUser = async (code : string)=>{
        const { tokens } = await oauthClient.getToken(code);
      oauthClient.setCredentials(tokens);

      const oauth2 = google.oauth2({ version: "v2", auth: oauthClient });
      const { data } = await oauth2.userinfo.get();

      return data;
}