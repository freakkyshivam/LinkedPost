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

    
    const [
 usersResult,
  twoFaResult,
  pwResult,
  linkedinResult,
  apiKeyResult,
  personaResult,
] = await Promise.all([
  db.select({
    id: users.id,
    name: users.name,
    email: users.email,
    avatar: users.avatar,
    createdAt: users.created_at,
  })
    .from(users)
    .where(eq(users.id, req.user.id))
    .limit(1),

  db.select({
    twoFactorEnabled: two_fa_schema.twoFactorEnabled,
  })
    .from(two_fa_schema)
    .where(eq(two_fa_schema.user_id, req.user.id))
    .limit(1),

  db.select({
    hasPassword: user_password.hashPassword,
  })
    .from(user_password)
    .where(eq(user_password.user_id, req.user.id))
    .limit(1),

  db.select({
    id: linkedinTokens.id,
    expires_at: linkedinTokens.expires_at,
  })
    .from(linkedinTokens)
    .where(eq(linkedinTokens.user_id, req.user.id))
    .limit(1),

  db.select({
    id: keys.id,
  })
    .from(keys)
    .where(eq(keys.user_id, req.user.id))
    .limit(1),

  db.select({
    role: user_persona.role,
    focus: user_persona.focus,
    goal: user_persona.goal,
  })
    .from(user_persona)
    .where(eq(user_persona.user_id, req.user.id))
    .limit(1),
]);

const user = usersResult[0];
const twoFaRow = twoFaResult[0];
const pwRow = pwResult[0];
const linkedinToken = linkedinResult[0];
const apiKey = apiKeyResult[0];
const persona = personaResult[0];

 if (!user) {
      return res.status(401).json({ success: false, msg: "Unauthorized" });
 }

    const response = {
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        createdAt: user.createdAt,
        twoFactorEnabled: twoFaRow?.twoFactorEnabled ?? false,
        hasPassword: !!pwRow?.hasPassword,
        isLinkedInConnected:
          !!linkedinToken && linkedinToken.expires_at > new Date(),
        hasApiKeys: !!apiKey,
       is_user_persona: persona ?? false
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
