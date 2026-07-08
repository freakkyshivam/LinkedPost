import type { Request, Response } from "express";
import db from "../../../../db/db.js";
import { users, sessions } from "../../../../db/index.js";
import { eq } from "drizzle-orm";
import { generateOtp } from "../../../auth/utils/generate_otp.js";
import redis from "../../../../config/redis.js";
import { emailQueueV2 } from "../../../notifications/queue/v2/queue.js";
import argon2 from "argon2";

// send set new password otp
export const sendSetPasswordOtp = async (req: Request, res: Response) => {
  const userId = req.user?.id;

  if (!userId) {
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const [user] = await db.select().from(users).where(eq(users.id, userId));

  if (!user) {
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

  return res.status(200).json({
    success: true,
    msg: "Password set otp successfully sent to email .....!!",
  });
};

// set  new password

export const setPassword = async (req: Request, res: Response) => {
  const user_id = req.user?.id;
  if (!user_id) {
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const [user] = await db.select().from(users).where(eq(users.id, user_id));

  if (!user) {
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const { otp, password } = req.body;

  if (!otp || !password) {
    return res.status(400).json({
      success: false,
      msg: "Invalid data",
    });
  }

  const secret = await redis.get(`password:set:${user_id}`);

  if (!secret) {
    return res.status(400).json({
      success: false,
      msg: "OTP expired",
    });
  }

  if (otp !== secret) {
    return res.status(400).json({
      success: false,
      msg: "Wrong OTP",
    });
  }

  const hashPassword = await argon2.hash(password);

  await db
    .update(users)
    .set({
      hashPassword: hashPassword,
    })
    .where(eq(users.id, user_id));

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

  return res.status(200).json({
    success: true,
    msg: "Password set successfully",
  });
};

// update existing password password
export const updatePassword = async (req: Request, res: Response) => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ success: false, msg: "Unauthorized" });
  }

  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user) {
    return res.status(401).json({ success: false, msg: "Unauthorized" });
  }

  if (!user.hashPassword) {
    return res.status(400).json({
      success: false,
      msg: "No password set. Use set-password instead.",
    });
  }

  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ success: false, msg: "Invalid data" });
  }

  const isValid = await argon2.verify(user.hashPassword, currentPassword);
  if (!isValid) {
    return res
      .status(400)
      .json({ success: false, msg: "Incorrect current password" });
  }

  const isSame = await argon2.verify(user.hashPassword, newPassword);
  if (isSame) {
    return res.status(400).json({
      success: false,
      msg: "New password must differ from the current password",
    });
  }

  const hashed = await argon2.hash(newPassword);
  await db
    .update(users)
    .set({ hashPassword: hashed })
    .where(eq(users.id, userId));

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

  return res
    .status(200)
    .json({ success: true, msg: "Password updated successfully" });
};
