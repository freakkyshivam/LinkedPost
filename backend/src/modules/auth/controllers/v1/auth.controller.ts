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
