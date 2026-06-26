import type { Request, Response } from "express";
import { user_profile } from "../../../../db/index.js";
import db from "../../../../db/db.js";
import { eq } from "drizzle-orm";
import redis from "../../../../config/redis.js";

import { onboardingValidator } from "../../../../shared/validators/v2/onboarding.validator.js";

export const onboarding = async (req: Request, res: Response) => {
  const user_id = req.user?.id;

  if (!user_id) {
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const validatorResult = await onboardingValidator.safeParseAsync(req.body);

  if (!validatorResult.success) {
    return res.status(400).json({
      success: false,
      msg: validatorResult.error.flatten().fieldErrors,
    });
  }

  const { role, focus, goal } = validatorResult.data;

  const [existingProfile] = await db
    .select()
    .from(user_profile)
    .where(eq(user_profile.user_id, user_id));

  // Invalidate user cache
  const cacheKey = `user:me:${user_id}`;
  await redis.del(cacheKey);

  if (existingProfile) {
    await db
      .update(user_profile)
      .set({ role, focus, goal, onboarding_complete: true })
      .where(eq(user_profile.user_id, user_id));
    return res.status(200).json({
      success: true,
      msg: "User preferences updated successfully",
    });
  } else {
    await db.insert(user_profile).values({
      role,
      focus,
      goal,
      user_id,
      onboarding_complete: true,
    });
    return res.status(201).json({
      success: true,
      msg: "Onboarding profile is completed",
    });
  }
};
