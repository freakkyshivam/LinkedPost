import type { Request, Response } from "express";
import { google } from "googleapis";
import crypto from "node:crypto";
import session from "express-session";
import axios from "axios";

import db from "../../db/db.js";
import users from "../../db/schema/user_schema.js";

import { eq } from "drizzle-orm";

import url from "node:url";

const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const scopes = ["openid", "profile", "email"];
const oauthClient = new google.auth.OAuth2({
  client_id: process.env.GOOGLE_CLIENT_ID!,
  client_secret: process.env.GOOGLE_CLIENT_SECRET!,
  redirectUri: process.env.GOOGLE_REDIRECT_URI!,
});

export const initiateGoogle = (req: Request, res: Response) => {
  const state = crypto.randomBytes(32).toString("hex");

  req.session.oauthState = state;

  const athorizationUrl = oauthClient.generateAuthUrl({
    access_type: "offline",
    state: state,
    scope: scopes,
    include_granted_scopes: true,
  });
  res.redirect(athorizationUrl);
};

export const googleCallback = async (req: Request, res: Response) => {
  const clientUrl = process.env.CLIENT_URL ?? "http://localhost:5173";

  try {
    const q = url.parse(req.url, true).query;

    if (q.error) {
      console.log("Error", q.error);
    } else if (q.state !== req.session.oauthState) {
      console.log("State mismatch. Possible CSRF attack");
      res.end("State mismatch. Possible CSRF attack");
    } else {
      const code = Array.isArray(q.code) ? q.code[0] : q.code;

      if (!code) {
        return res.redirect(`${clientUrl}/login?error=missing_code`);
      }
      const { tokens } = await oauthClient.getToken(code);
      oauthClient.setCredentials(tokens);

      const oauth2 = google.oauth2({ version: "v2", auth: oauthClient });
      const { data } = await oauth2.userinfo.get();

      if (!data.email) {
        return res.status(400).json({
          success: false,
          msg: "Google not provided email in response",
        });
      }

      const name = data.name || data.given_name || data.email;
      await db
        .insert(users)
        .values({
          name: name,
          email: data.email,
          google_id: data.id,
          avatar: data.picture,
        })
        .onConflictDoUpdate({
          target: users.email,
          set: {
            google_id: data.id,
            avatar: data.picture,
          },
        });

      return res.status(201).json({
        success: false,
        msg: "User created",
      });
      // access_token
      // sid
      // refresh_token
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
