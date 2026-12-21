import type { Request, Response } from "express";
import { env } from "../../../../config/env.js";
import { authCookie, saveCookies, saveSessions, sessionCredentials, validSession } from "../../utils/auth.utils.js";
import { sessions, users } from "../../../../db/index.js";
import db from "../../../../db/db.js";
import { eq } from "drizzle-orm";
import logger from "../../../../shared/logger/logger.js";

export const refreshToken = async (req: Request, res: Response) => {
  const sid = req.cookies?.sid;
  const invalid = () => res.status(401).json({ success: false, msg: "Session expired, please login again" });
  if (!sid) return invalid();
  const result = await db.transaction(async tx => {
    const [session] = await tx.select().from(sessions).where(eq(sessions.sid, sid)).for("update");
    if (!session) return;
    if (!validSession(session)) {
      await tx.delete(sessions).where(eq(sessions.sid, sid));
      return;
    }
    const [user] = await tx.select().from(users).where(eq(users.id, session.user_id));
    if (!user) return;
    const next = sessionCredentials(user);
    const [rotated] = await tx.update(sessions).set(next).where(eq(sessions.sid, sid)).returning();
    if (rotated) return { user, next };
  });
  // A concurrent losing request must never clear or overwrite the winning cookies.
  if (!result) return invalid();
  saveCookies(res, result.user, result.next);
  return res.status(200).json({ success: true, msg: "Token rotated" });
};

export const logout = async (req: Request, res: Response) => {
  const sid = req.cookies?.sid;
  if (sid) await db.delete(sessions).where(eq(sessions.sid, sid));
  req.session.destroy(() => {
    res.clearCookie("sid", authCookie());
    res.clearCookie("access_token", authCookie());
    res.clearCookie("connect.sid", authCookie());
    res.redirect("/");
  });
};

// get active session
export const getActiveSession = async (req: Request, res: Response) => {
  const userId = req.session.conflict?.userId;

  if (!userId) {
    logger.warn({ module: "auth", controller: "auth_v1", subController: "getActiveSession" }, "no pending login user id");
    return res.status(403).json({ success: false, msg: "No pending login" });
  }

  const rows = await db.select().from(sessions).where(eq(sessions.user_id, userId));
  const session = rows.find(validSession);

  if (!session || session.created_at?.getTime() !== req.session.conflict?.started) {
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
  const userId = req.session.conflict?.userId;

  if (!userId) {
    logger.warn({ module: "auth", controller: "auth_v1", subController: "terminateOther" }, "no pending login user id");
    return res.status(403).json({ success: false, msg: "No pending login" });
  }

  const [user] = await db.select().from(users).where(eq(users.id, userId));

  if (!user) {
    logger.warn({ module: "auth", controller: "auth_v1", subController: "terminateOther", userId }, "user not found");
    return res.status(404).json({ success: false, msg: "User not found" });
  }

  const result = await saveSessions(user, req, res, true);
  if (result.hasActiveSession) return res.status(409).json({ success: false, msg: "Session changed. Sign in again." });
  logger.info({ module: "auth", controller: "auth_v1", subController: "terminateOther", userId }, "terminated other session and created new session");

  return res.redirect(`${env.CLIENT_URL}/dashboard`);
};
