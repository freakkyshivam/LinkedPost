import axios from "axios";
import { env } from "../../../config/env.js";

type LinkedInToken = {
  access_token: string;
  expires_in: number;
};

type LinkedInUserInfo = {
  sub: string;
  name: string;
  email?: string;
  picture?: string;
};

export function getLinkedInAuthorizationUrl(state: string, redirectUri: string) {
  const params = new URLSearchParams({
    response_type: "code",
    client_id: env.LINKEDIN_CLIENT_ID,
    redirect_uri: redirectUri,
    state,
    scope: "openid profile email w_member_social",
  });
  return `https://www.linkedin.com/oauth/v2/authorization?${params}`;
}

export async function exchangeLinkedInCode(code: string, redirectUri: string) {
  const params = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: redirectUri,
    client_id: env.LINKEDIN_CLIENT_ID,
    client_secret: env.LINKEDIN_CLIENT_SECRET,
  });
  const { data } = await axios.post<LinkedInToken>(
    "https://www.linkedin.com/oauth/v2/accessToken",
    params,
    { headers: { "Content-Type": "application/x-www-form-urlencoded" } },
  );
  return data;
}

export async function getLinkedInUserInfo(accessToken: string) {
  const { data } = await axios.get<LinkedInUserInfo>(
    "https://api.linkedin.com/v2/userinfo",
    { headers: { Authorization: `Bearer ${accessToken}` } },
  );
  return data;
}
