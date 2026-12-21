import jwt from "jsonwebtoken";
import type { StringValue } from "ms";
import crypto from "node:crypto";
import type { Request, Response } from "express";
import { eq, type InferSelectModel } from "drizzle-orm";
import { env } from "../../../config/env.js";
import { users, sessions, two_fa_schema } from "../../../db/index.js";
import db from "../../../db/db.js";

export type IUser = InferSelectModel<typeof users>;

export const authCookie = () => ({
  httpOnly: true,
  path: "/",
  secure: env.NODE_ENV === "production",
  sameSite: env.NODE_ENV === "production" ? "none" : "lax",
} as const);

export function sessionCredentials(user: IUser) {
  const sid = crypto.randomBytes(32).toString("hex");
  const refresh_token = jwt.sign({ id: user.id }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_SECRET_EXPIRY as StringValue,
    jwtid: crypto.randomUUID(),
  });
  const { exp } = jwt.decode(refresh_token) as jwt.JwtPayload;
  const expires_at = new Date(Math.min(exp! * 1000, Date.now() + 30 * 86400000));
  return { sid, refresh_token, expires_at };
}

export function validSession(row: typeof sessions.$inferSelect) {
  if (row.expires_at <= new Date()) return false;
  try {
    const payload = jwt.verify(row.refresh_token, env.JWT_REFRESH_SECRET);
    return typeof payload !== "string" && payload.id === row.user_id && !!payload.exp;
  } catch {
    return false;
  }
}

export function saveCookies(res: Response, user: IUser, session: ReturnType<typeof sessionCredentials>) {
  const access = jwt.sign({ id: user.id, email: user.email }, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_SECRET_EXPIRY as StringValue,
  });
  const { exp } = jwt.decode(access) as jwt.JwtPayload;
  res.cookie("access_token", access, { ...authCookie(), maxAge: exp! * 1000 - Date.now() });
  res.cookie("sid", session.sid, { ...authCookie(), maxAge: session.expires_at.getTime() - Date.now() });
}

export async function needsTwoFactor(req: Request, userId: string) {
  const [row] = await db.select().from(two_fa_schema).where(eq(two_fa_schema.user_id, userId));
  if (!row?.twoFactorEnabled) return false;
  delete req.session.conflict;
  req.session.twoFactorUserId = userId;
  await new Promise<void>((resolve, reject) => req.session.save(err => err ? reject(err) : resolve()));
  return true;
}

export async function saveSessions(user: IUser, req: Request, res: Response, replace = false) {
  const result = await db.transaction(async tx => {
    // A row exists even on first login, so simultaneous logins serialize here.
    await tx.select({ id: users.id }).from(users).where(eq(users.id, user.id)).for("update");
    const rows = await tx.select().from(sessions).where(eq(sessions.user_id, user.id)).for("update");
    const active = rows.find(validSession);
    if (replace && (!active || active.created_at?.getTime() !== req.session.conflict?.started)) {
      return { hasActiveSession: true, session: active };
    }
    if (active && !replace) return { hasActiveSession: true, session: active };
    if (rows.length) await tx.delete(sessions).where(eq(sessions.user_id, user.id));
    const [session] = await tx.insert(sessions).values({
      ...sessionCredentials(user), user_id: user.id, user_agent: req.headers["user-agent"], ip: req.ip,
    }).returning();
    if (!session) throw new Error("Failed to create session");
    return { hasActiveSession: false, session };
  });
  delete req.session.twoFactorUserId;
  delete req.session.conflict;
  if (result.hasActiveSession) {
    if (!replace && result.session?.created_at) {
      req.session.conflict = { userId: user.id, started: result.session.created_at.getTime() };
    }
  } else {
    saveCookies(res, user, result.session!);
  }
  return result;
}
