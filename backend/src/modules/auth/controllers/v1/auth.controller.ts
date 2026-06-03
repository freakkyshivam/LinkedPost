import type { Request, Response } from "express";

import crypto from "node:crypto";
import url from "node:url";

import { env } from "../../../../config/env.js";

import { oauthClient, scopes, getGoogleUser } from "../../strategies/google.strategy.js";
import { saveUser } from "../../utils/save_user_in_db.js";
import {
  generateAccessToken,
  generateRefreshToken,
  generateSid,
  saveCookies,
  saveSessions,
} from "../../utils/auth.utils.js";
import { sessions, users } from "../../../../db/index.js";
import db from "../../../../db/db.js";
import { and, eq } from "drizzle-orm";
import jwt from "jsonwebtoken";
import axios from "axios";
import { saveLinkedinToken } from "../../utils/save_linkedin_tokens.js";
import { emailQueue } from "../../../notifications/queue/queue.js";

// initiate google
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
    if (err) return res.status(500).json({ error: "Session error" });
    res.redirect(authorizationUrl);
  });
};

// Google callback
export const googleCallback = async (req: Request, res: Response) => {
  const clientUrl = env.CLIENT_URL ?? "http://localhost:5173";

  try {
    const q = url.parse(req.url, true).query;

    if (q.error) {
      console.log("Error", q.error);
      return res.redirect(`${clientUrl}/login?error=${q.error}`);
    } else if (q.state !== req.session.oauthState) {
      console.log("State mismatch. Possible CSRF attack");
      return res.redirect(`${clientUrl}/login?error=state_mismatch`);
      //  return res.status(403).end("State mismatch. Possible CSRF attack");
    } else {
      const code = Array.isArray(q.code) ? q.code[0] : q.code;

      if (!code) {
        return res.redirect(`${clientUrl}/login?error=missing_code`);
      }

      const data = await getGoogleUser(code);

      if (!data) {
        return res.status(400).json({
          success: false,
          msg: "Google not provided any data",
        });
      }

      if (!data?.email) {
        return res.status(400).json({
          success: false,
          msg: "Google not provided email in response",
        });
      }

      const name = data.name || data.given_name || data.email;

      const {user, isNewUser} = await saveUser(
        name,
        data.email,
        data.picture ?? "",
        data.id ?? undefined,
      );
      if (!user) return;

      const result = await saveSessions(user, req, res);

      if (result?.hasActiveSession) {
        req.session.pendingUserId = user.id;
        await new Promise((resolve) => req.session.save(resolve));
        return res.redirect(`${clientUrl}/auth/active-session`);
      }
      if(isNewUser){
      await emailQueue.add("welcome", {
        type: "welcome",
        to: user.email,
        name: user.name,
      });
    }
      return res.redirect(`${clientUrl}/dashboard`);
    }
  } catch (error) {
    console.error("Google OAuth error:", error);
    return res.redirect(`${clientUrl}/login?error=auth_failed`);
  }
};

// inititate linkedin
export const initiateLinkedIn = (req: Request, res: Response) => {
  const state = crypto.randomBytes(32).toString("hex");
  req.session.oauthState = state;

  const params = new URLSearchParams({
    response_type: "code",
    client_id: env.LINKEDIN_CLIENT_ID,
    redirect_uri: env.LINKEDIN_REDIRECT_URI,
    state,
    scope: "openid profile email w_member_social",
  });

  req.session.save((err) => {
    if (err) return res.status(500).json({ error: "Session error" });
    res.redirect(`https://www.linkedin.com/oauth/v2/authorization?${params}`);
  });
};

// linkedin callback
export const linkedinCallback = async (req: Request, res: Response) => {
  const clientUrl = env.CLIENT_URL;

  try {
    const { code, state, error } = req.query as Record<
      string,
      string | undefined
    >;

    if (error) {
      return res.redirect(`${clientUrl}/login?error=${error}`);
    }

    if (!code || !state) {
      return res.status(400).json({
        success: false,
        msg: "Missing code or state",
      });
    }

    if (!req.session.oauthState || state !== req.session.oauthState) {
      return res.status(403).json({
        success: false,
        msg: "State mismatch : Possible CSRF attack",
      });
    }

    const params = new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: env.LINKEDIN_REDIRECT_URI,
      client_id: env.LINKEDIN_CLIENT_ID,
      client_secret: env.LINKEDIN_CLIENT_SECRET,
    });

    const tokenResponse = await axios.post(
      "https://www.linkedin.com/oauth/v2/accessToken",
      params,
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } },
    );

    const { access_token, expires_in } = tokenResponse.data;

    const expiresAt = new Date(Date.now() + expires_in * 1000);

    const userInfoResponse = await axios.get(
      "https://api.linkedin.com/v2/userinfo",
      {
        headers: { Authorization: `Bearer ${access_token}` },
      },
    );

    const { sub: linkedinId, name, email, picture } = userInfoResponse.data;

    if (!email) {
      return res
        .status(400)
        .json({ success: false, msg: "LinkedIn did not provide email" });
    }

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
    if (!user) return;

    await saveLinkedinToken(user.id, access_token, expiresAt);

    const result = await saveSessions(user, req, res);

    if (result?.hasActiveSession) {
      req.session.pendingUserId = user.id;
      await new Promise((resolve) => req.session.save(resolve));
      return res.redirect(`${clientUrl}/auth/active-session`);
    }

    if(isNewUser){
      await emailQueue.add("welcome", {
        type: "welcome",
        to: user.email,
        name: user.name,
      });
    }
    return res.redirect(`${clientUrl}/dashboard`);
  } catch (error) {
    console.error("LinkedIn OAuth error:", error);
    return res.redirect(`${clientUrl}/login?error=auth_failed`);
  }
};

// refresh token
export const refreshToken = async (req: Request, res: Response) => {
  try {
    const { sid } = req.cookies;

    if (!sid) {
      console.log("Session id is missing");

      return res.status(401).json({
        success: false,
        msg: "Session id is missing",
      });
    }

    const [session] = await db
      .select()
      .from(sessions)
      .where(eq(sessions.sid, sid));

    if (!session) {
      console.log("Session not found");

      return res.status(401).json({
        success: false,
        msg: "Session not found",
      });
    }

    if (session.expires_at < new Date()) {
      await db.delete(sessions).where(eq(sessions.sid, sid));
      return res.status(401).json({ success: false, msg: "Session expired" });
    }

    const decoded = jwt.verify(session.refresh_token, env.JWT_REFRESH_SECRET);

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, session.user_id));

    if (!user) {
      throw new Error("Session expired");
    }

    const new_access_token = generateAccessToken(user?.id, user?.email);
    const new_refresh_token = generateRefreshToken(user.id);
    const new_sid = generateSid();
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await db
      .update(sessions)
      .set({
        sid: new_sid,
        refresh_token: new_refresh_token,
        expires_at: expiresAt,
      })
      .where(and(eq(sessions.user_id, user.id), eq(sessions.sid, sid)));

    await saveCookies(req, res, new_access_token, new_sid);
    console.log("🔃 Token rotated");

    return res.status(200).json({
      success: true,
      msg: "Token rotated",
    });
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return res
        .status(401)
        .json({ success: false, msg: "Session expired, please login again" });
    }
    return res
      .status(500)
      .json({ success: false, msg: "Internal server error" });
  }
};

// logout
export const logout = async (req: Request, res: Response) => {
  await db.delete(sessions).where(eq(sessions.sid, req?.cookies?.sid));

  req.session.destroy(() => {
    res.clearCookie("sid");
    res.clearCookie("access_token");
    res.redirect("/");
  });
};

// get active session
export const getActiveSession = async (req: Request, res: Response) => {
  const userId = req?.session?.pendingUserId;

  if (!userId) {
    return res.status(403).json({ success: false, msg: "No pending login" });
  }

  const [session] = await db
    .select()
    .from(sessions)
    .where(eq(sessions.user_id, userId))
    .limit(1);

  if (!session) {
    return res
      .status(404)
      .json({ success: false, msg: "No active session found" });
  }

  return res.json({
    success: true,
    data: {
      device: session.user_agent,
      ip: session.ip,
      started: session.created_at,
    },
  });
};

// terminate other session
export const terminateOther = async (req: Request, res: Response) => {
  const userId = req.session.pendingUserId;

  if (!userId) {
    return res.status(403).json({ success: false, msg: "No pending login" });
  }

  await db.delete(sessions).where(eq(sessions.user_id, userId));

  const [user] = await db.select().from(users).where(eq(users.id, userId));

  if (!user) {
    return res.status(404).json({ success: false, msg: "User not found" });
  }

  delete req.session.pendingUserId;

  await saveSessions(user, req, res);

  return res.redirect(`${env.CLIENT_URL}/dashboard`);
};
