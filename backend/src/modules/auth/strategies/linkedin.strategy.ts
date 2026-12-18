import { env } from "../../../config/env.js";
import axios from "axios";
import { saveUser } from "../../auth/utils/save_user_in_db.js";
import { sessions, users, linkedin_oauth_token } from "../../../db/index.js";
import db from "../../../db/db.js";
import { and, eq } from "drizzle-orm";
import { type Response } from "express";
import logger from "../../../shared/pino/logger.js";

type LinkedinProfile = {
  linkedinId: string;
  name: string;
  email: string;
  picture?: string;
};

 export const exchangeCodeForToken = async (code: string) => {
   const params = new URLSearchParams({
      grant_type: "authorization_code",
      code : code,
      redirect_uri: env.LINKEDIN_REDIRECT_URI,
      client_id: env.LINKEDIN_CLIENT_ID,
      client_secret: env.LINKEDIN_CLIENT_SECRET,
    });
    
     const tokenResponse = await axios.post(
      "https://www.linkedin.com/oauth/v2/accessToken",
      params,
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } },
    );

    logger.info({ module: "auth", strategy: "linkedin", action: "exchangeCodeForToken" }, "exchanged linkedin oauth code for token");
    return tokenResponse.data;
};


export const getLinkedinUser = async (access_token : string)=>{
 const {data} = await axios.get(
      "https://api.linkedin.com/v2/userinfo",
      {
        headers: { Authorization: `Bearer ${access_token}` },
      },
    );
    logger.info({ module: "auth", strategy: "linkedin", action: "getLinkedinUser" }, "fetched linkedin user profile");
    return data
}

export const loginWithLinkedin = async (
  profile: LinkedinProfile, res : Response
) => {
  const { linkedinId, name, email, picture } = profile;
  const clientUrl = env.CLIENT_URL;

    // Look up existing user by linkedin_id in linkedin_oauth_token table
    const [existingLinkedinUser] = await db
          .select()
          .from(linkedin_oauth_token)
          .where(eq(linkedin_oauth_token.google_id, linkedinId))
          .limit(1);

    if (existingLinkedinUser) {
      // Verify email matches the user
      const [linkedUser] = await db.select().from(users).where(eq(users.id, existingLinkedinUser.user_id!)).limit(1);
      if (linkedUser && linkedUser.email !== email) {
        logger.warn({ module: "auth", strategy: "linkedin", action: "loginWithLinkedin", userId: linkedUser.id }, "linkedin email mismatch");
        return res.redirect(`${clientUrl}/login?error=email_mismatch`);
      }
    }
    
        const {user,isNewUser} = await saveUser(
          name,
          email,
          picture ?? "",
          undefined,
          linkedinId,
        );
        logger.info({ module: "auth", strategy: "linkedin", action: "loginWithLinkedin", userId: user?.id, isNewUser }, "processed linkedin login");
        
};