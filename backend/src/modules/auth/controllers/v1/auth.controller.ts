import type { Request, Response } from "express";
 

import { env } from "../../../../config/env.js";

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
import logger from "../../../../shared/logger/logger.js";
 


// refresh token
export const refreshToken = async (req: Request, res: Response) => {
  try {
    const { sid } = req.cookies;

    if (!sid) {
      logger.warn({ module: "auth", controller: "auth_v1", subController: "refreshToken" }, "session id is missing");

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
      logger.warn({ module: "auth", controller: "auth_v1", subController: "refreshToken" }, "session not found");

      return res.status(401).json({
        success: false,
        msg: "Session not found",
      });
    }

    if (session.expires_at < new Date()) {
      await db.delete(sessions).where(eq(sessions.sid, sid));
      logger.warn({ module: "auth", controller: "auth_v1", subController: "refreshToken", userId: session.user_id }, "session expired");
      return res.status(401).json({ success: false, msg: "Session expired" });
    }

    const decoded = jwt.verify(session.refresh_token, env.JWT_REFRESH_SECRET);

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, session.user_id));

    if (!user) {
      logger.warn({ module: "auth", controller: "auth_v1", subController: "refreshToken", userId: session.user_id }, "user not found for session");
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
    logger.info({ module: "auth", controller: "auth_v1", subController: "refreshToken", userId: user.id }, "token rotated");

    return res.status(200).json({
      success: true,
      msg: "Token rotated",
    });
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      logger.warn({ module: "auth", controller: "auth_v1", subController: "refreshToken" }, "refresh token expired");
      return res
        .status(401)
        .json({ success: false, msg: "Session expired, please login again" });
    }
    const err = error instanceof Error ? error : new Error(String(error));
    logger.error(
      { module: "auth", controller: "auth_v1", subController: "refreshToken", err: err.message, stack: err.stack },
      "refresh token failed"
    );
    return res
      .status(500)
      .json({ success: false, msg: "Internal server error" });
  }
};

// logout
export const logout = async (req: Request, res: Response) => {
  const userId = req.user?.id;
  await db.delete(sessions).where(eq(sessions.sid, req?.cookies?.sid));
  logger.info({ module: "auth", controller: "auth_v1", subController: "logout", userId }, "user logged out");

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
    logger.warn({ module: "auth", controller: "auth_v1", subController: "getActiveSession" }, "no pending login user id");
    return res.status(403).json({ success: false, msg: "No pending login" });
  }

  const [session] = await db
    .select()
    .from(sessions)
    .where(eq(sessions.user_id, userId))
    .limit(1);

  if (!session) {
    logger.warn({ module: "auth", controller: "auth_v1", subController: "getActiveSession", userId }, "no active session found");
    return res
      .status(404)
      .json({ success: false, msg: "No active session found" });
  }

  logger.info({ module: "auth", controller: "auth_v1", subController: "getActiveSession", userId }, "fetched active session");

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
    logger.warn({ module: "auth", controller: "auth_v1", subController: "terminateOther" }, "no pending login user id");
    return res.status(403).json({ success: false, msg: "No pending login" });
  }

  await db.delete(sessions).where(eq(sessions.user_id, userId));

  const [user] = await db.select().from(users).where(eq(users.id, userId));

  if (!user) {
    logger.warn({ module: "auth", controller: "auth_v1", subController: "terminateOther", userId }, "user not found");
    return res.status(404).json({ success: false, msg: "User not found" });
  }

  delete req.session.pendingUserId;

  await saveSessions(user, req, res);
  logger.info({ module: "auth", controller: "auth_v1", subController: "terminateOther", userId }, "terminated other session and created new session");

  return res.redirect(`${env.CLIENT_URL}/dashboard`);
};
