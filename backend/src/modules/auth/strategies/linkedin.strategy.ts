import { env } from "../../../config/env.js";
import axios from "axios";
import { saveUser } from "../../auth/utils/save_user_in_db.js";
import { sessions, users } from "../../../db/index.js";
import db from "../../../db/db.js";
import { and, eq } from "drizzle-orm";
import { type Response } from "express";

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

    return tokenResponse.data;
};


export const getLinkedinUser = async (access_token : string)=>{
 const {data} = await axios.get(
      "https://api.linkedin.com/v2/userinfo",
      {
        headers: { Authorization: `Bearer ${access_token}` },
      },
    );
    return data
}

export const loginWithLinkedin = async (
  profile: LinkedinProfile, res : Response
) => {
  const { linkedinId, name, email, picture } = profile;
  const clientUrl = env.CLIENT_URL;

    const [existingGoogleUser] = await db
          .select()
          .from(users)
          .where(eq(users.linkedin_id, linkedinId))
          .limit(1);
    
        if (existingGoogleUser && existingGoogleUser.email !== email) {
          return res.redirect(`${clientUrl}/login?error=email_mismatch`);
        }
    
        const {user,isNewUser} = await saveUser(
          name,
          email,
          picture ?? "",
          undefined,
          linkedinId,
        );

        
};