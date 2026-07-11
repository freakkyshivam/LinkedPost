import type { Request, Response } from "express";
import db from "../../../../db/db.js";
import {
  scheduler,
  topics,
  users,
  linkedinTokens,
  keys,
  sessions,
  user_persona,
  user_password,
  two_fa_schema,
} from "../../../../db/index.js";
import { eq } from "drizzle-orm";
import { toHumanReadable } from "../../../../shared/utils/cron_utils.js";
import { generateOtp } from "../../../auth/utils/generate_otp.js";
import redis from "../../../../config/redis.js";
import { emailQueue } from "../../../notifications/queue/v1/queue.js";
import argon2 from "argon2";

export const getMe = async (req: Request, res: Response) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ success: false, msg: "Unauthorized" });
    }

    const cacheKey = `user:me:${req.user.id}`;

    const cached = await redis.get(cacheKey);

    if (cached) {
      return res.json(JSON.parse(cached));
    }

    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        avatar: users.avatar,
        createdAt: users.created_at,
      })
      .from(users)
      .where(eq(users.id, req.user.id))
      .limit(1);

    if (!user) {
      return res.status(401).json({ success: false, msg: "Unauthorized" });
    }

    // Fetch 2FA and password status from dedicated tables
    const [twoFaRow] = await db.select({ twoFactorEnabled: two_fa_schema.twoFactorEnabled })
      .from(two_fa_schema).where(eq(two_fa_schema.user_id, req.user.id));
    const [pwRow] = await db.select({ hashPassword: user_password.hashPassword })
      .from(user_password).where(eq(user_password.user_id, req.user.id));

    const [linkedinToken] = await db
      .select({ id: linkedinTokens.id, expires_at: linkedinTokens.expires_at })
      .from(linkedinTokens)
      .where(eq(linkedinTokens.user_id, req.user.id))
      .limit(1);

    const [apiKey] = await db
      .select({ id: keys.id })
      .from(keys)
      .where(eq(keys.user_id, req.user.id))
      .limit(1);

    const [is_user_persona] = await db
      .select()
      .from(user_persona)
      .where(eq(user_persona.user_id, req.user.id));

    const response = {
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        createdAt: user.createdAt,
        twoFactorEnabled: twoFaRow?.twoFactorEnabled ?? false,
        hasPassword: !!pwRow?.hashPassword,
        isLinkedInConnected:
          !!linkedinToken && linkedinToken.expires_at > new Date(),
        hasApiKeys: !!apiKey,
        is_user_persona : is_user_persona? {
          role: is_user_persona.role,
          focus: is_user_persona.focus,
          goal: is_user_persona.goal,
        } : false
      },
    };

    await redis.set(cacheKey, JSON.stringify(response), "EX", 300);

    return res.json(response);
  } catch (error) {
    console.error("getMe error:", error);
    return res
      .status(500)
      .json({ success: false, msg: "Internal server error" });
  }
};