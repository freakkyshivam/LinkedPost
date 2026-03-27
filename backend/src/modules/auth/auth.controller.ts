import type { Request, Response } from "express";
 
import crypto from "node:crypto";
import url from "node:url";

import { env } from "../../config/env.js";

import { oauthClient, scopes,getGoogleUser } from "./google.strategy.js";
import { saveUser } from "./save_user_in_db.js";
import { saveSessions } from "./auth.utils.js";
 
export const initiateGoogle = (req: Request, res: Response) => {
  const state = crypto.randomBytes(32).toString("hex");

  const authorizationUrl = oauthClient.generateAuthUrl({
    access_type: "offline",
    state: state,
    scope: scopes,
    include_granted_scopes: true,
  });
  req.session.oauthState = state;
  req.session.save((err) => {   
  if(err) return res.status(500).json({ error: 'Session error' });
  res.redirect(authorizationUrl);
});
 
};

export const googleCallback = async (req: Request, res: Response) => {
  const clientUrl = env.CLIENT_URL ?? "http://localhost:5173";

  try {
    const q = url.parse(req.url, true).query;

    if (q.error) {
      console.log("Error", q.error);
      return res.redirect(`${clientUrl}/login?error=${q.error}`);
    } else if (q.state !== req.session.oauthState) {
      console.log("State mismatch. Possible CSRF attack");
     return res.status(403).end("State mismatch. Possible CSRF attack");
    } else {
      const code = Array.isArray(q.code) ? q.code[0] : q.code;

      if (!code) {
        return res.redirect(`${clientUrl}/login?error=missing_code`);
      }
     
      const data = await getGoogleUser(code)

      if(!data){
        return res.status(400).json({
          success : false,
          msg : "Google not provided any data"
        })
      }

      if (!data?.email) {
        return res.status(400).json({
          success: false,
          msg: "Google not provided email in response",
        });
      }

      const name = data.name || data.given_name || data.email;
    
      const user = await saveUser(
         name,
         data.email,
         data.picture ?? "",
        data.id ?? undefined,
      )
      if(!user) return;
       await saveSessions(user, req, res);
      return res.redirect(`${clientUrl}/dashboard`);
    }
  } catch (error) {
    console.error("Google OAuth error:", error);
    return res.redirect(`${clientUrl}/login?error=auth_failed`);
  }
};

export const linkedinCallback = (req: Request, res: Response) => {};

export const initiateLinkedIn = (req: Request, res: Response) => {};

export const refreshToken = async (req: Request, res: Response) => {};

export const logout = (req: Request, res: Response) => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    res.clearCookie("access_token");
    res.clearCookie("refresh_token", { path: "/auth/refresh" });
    res.redirect("/");
  });
};
