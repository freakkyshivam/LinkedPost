import type { Request, Response } from "express";
import db from "../../../../db/db.js";
import { users, sessions, user_password } from "../../../../db/index.js";
import { eq } from "drizzle-orm";
import { generateOtp } from "../../../auth/utils/generate-otp.js";
import redis from "../../../../config/redis.js";
import { emailQueueV2 } from "../../../../jobs/queues/v2/email.queue.js";
import argon2 from "argon2";
import logger from "../../../../shared/logger/logger.js";

// send set new password otp
export const sendSetPasswordOtp = async (req: Request, res: Response) => {
  const userId = req.user?.id;

  if (!userId) {
    logger.warn({ module: "user", controller: "password_v2", subController: "sendSetPasswordOtp" }, "unauthorized sendSetPasswordOtp attempt");
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const [user] = await db.select().from(users).where(eq(users.id, userId));

  if (!user) {
    logger.warn({ module: "user", controller: "password_v2", subController: "sendSetPasswordOtp", userId }, "user not found");
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }
  const secret = generateOtp(8);

  await redis.set(`password:set:${userId}`, secret, "EX", 600);

  await emailQueueV2.add("password_set_otp", {
    type: "password_set_otp",
    to: user.email,
    name: user.name,
    otp: secret,
  });

  logger.info({ module: "user", controller: "password_v2", subController: "sendSetPasswordOtp", userId }, "set-password otp queued");

  return res.status(200).json({
    success: true,
    msg: "Password set otp successfully sent to email .....!!",
  });
};

// set  new password

export const setPassword = async (req: Request, res: Response) => {
  const user_id = req.user?.id;
  if (!user_id) {
    logger.warn({ module: "user", controller: "password_v2", subController: "setPassword" }, "unauthorized setPassword attempt");
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const [user] = await db.select().from(users).where(eq(users.id, user_id));

  if (!user) {
    logger.warn({ module: "user", controller: "password_v2", subController: "setPassword", userId: user_id }, "user not found");
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const { otp, password } = req.body;

  if (!otp || !password) {
    logger.warn({ module: "user", controller: "password_v2", subController: "setPassword", userId: user_id }, "missing otp or password");
    return res.status(400).json({
      success: false,
      msg: "Invalid data",
    });
  }

  const secret = await redis.get(`password:set:${user_id}`);

  if (!secret) {
    logger.warn({ module: "user", controller: "password_v2", subController: "setPassword", userId: user_id }, "set-password otp expired");
    return res.status(400).json({
      success: false,
      msg: "OTP expired",
    });
  }

  if (otp !== secret) {
    logger.warn({ module: "user", controller: "password_v2", subController: "setPassword", userId: user_id }, "wrong set-password otp");
    return res.status(400).json({
      success: false,
      msg: "Wrong OTP",
    });
  }

  const hashPassword = await argon2.hash(password);

  // Upsert into user_password table
  await db
    .insert(user_password)
    .values({ user_id: user_id, hashPassword })
    .onConflictDoUpdate({
      target: user_password.user_id,
      set: { hashPassword, updated_at: new Date() },
    });

  // Invalidate user cache
  const cacheKey = `user:me:${user_id}`;
  await redis.del(cacheKey);

  const [currentSession] = await db
    .select()
    .from(sessions)
    .where(eq(sessions.user_id, user_id));

  if (currentSession) {
    await emailQueueV2.add("password_update_alert", {
      type: "password_update_alert",
      to: user.email,
      name: user.name,
      meta: {
        ip: currentSession.ip!,
        device: currentSession.user_agent!,
        time: new Date().toLocaleString(),
      },
    });
  }

  await redis.del(`password:set:${user_id}`); // consume OTP — prevent replay
  logger.info({ module: "user", controller: "password_v2", subController: "setPassword", userId: user_id }, "password set successfully");

  return res.status(200).json({
    success: true,
    msg: "Password set successfully",
  });
};

// update existing password password
export const updatePassword = async (req: Request, res: Response) => {
  const userId = req.user?.id;
  if (!userId) {
    logger.warn({ module: "user", controller: "password_v2", subController: "updatePassword" }, "unauthorized updatePassword attempt");
    return res.status(401).json({ success: false, msg: "Unauthorized" });
  }

  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user) {
    logger.warn({ module: "user", controller: "password_v2", subController: "updatePassword", userId }, "user not found");
    return res.status(401).json({ success: false, msg: "Unauthorized" });
  }

  const [pwRow] = await db.select().from(user_password).where(eq(user_password.user_id, userId));

  if (!pwRow?.hashPassword) {
    logger.warn({ module: "user", controller: "password_v2", subController: "updatePassword", userId }, "no password configured for user");
    return res.status(400).json({
      success: false,
      msg: "No password set. Use set-password instead.",
    });
  }

  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    logger.warn({ module: "user", controller: "password_v2", subController: "updatePassword", userId }, "missing currentPassword or newPassword");
    return res.status(400).json({ success: false, msg: "Invalid data" });
  }

  const isValid = await argon2.verify(pwRow.hashPassword, currentPassword);
  if (!isValid) {
    logger.warn({ module: "user", controller: "password_v2", subController: "updatePassword", userId }, "incorrect current password");
    return res
      .status(400)
      .json({ success: false, msg: "Incorrect current password" });
  }

  const isSame = await argon2.verify(pwRow.hashPassword, newPassword);
  if (isSame) {
    logger.warn({ module: "user", controller: "password_v2", subController: "updatePassword", userId }, "new password matches current password");
    return res.status(400).json({
      success: false,
      msg: "New password must differ from the current password",
    });
  }

  const hashed = await argon2.hash(newPassword);
  await db
    .update(user_password)
    .set({ hashPassword: hashed, updated_at: new Date() })
    .where(eq(user_password.user_id, userId));

  const ip = req.ip;
  const device = req.headers["user-agent"];

  await emailQueueV2.add("password_update_alert", {
    type: "password_update_alert",
    to: user.email,
    name: user.name,
    meta: {
      ip: ip!,
      device: device!,
      time: new Date().toLocaleString(),
    },
  });

  logger.info({ module: "user", controller: "password_v2", subController: "updatePassword", userId }, "password updated successfully");

  return res
    .status(200)
    .json({ success: true, msg: "Password updated successfully" });
};
