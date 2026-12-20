import type { Request, Response } from "express";
import { user_persona, user_preferences, user_schedule, writing_style } from "../../../../db/index.js";
import db from "../../../../db/db.js";
import { eq } from "drizzle-orm";
import redis from "../../../../config/redis.js";
import { onboardingValidator } from "../../../../shared/validators/v2/onboarding.validator.js";
import logger from "../../../../shared/logger/logger.js";
export const onboarding = async (req: Request, res: Response) => {
  const user_id = req.user?.id;

  if (!user_id) {
    logger.warn({ module: "user", controller: "onboarding_v2", subController: "onboarding" }, "unauthorized onboarding attempt");
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const validatorResult = await onboardingValidator.safeParseAsync(req.body);

  if (!validatorResult.success) {
    logger.warn({ module: "user", controller: "onboarding_v2", subController: "onboarding", userId: user_id }, "onboarding validation failed");
    return res.status(400).json({
      success: false,
      msg: validatorResult.error.flatten().fieldErrors,
    });
  }

  const { role, focus, goal } = validatorResult.data;

  const [existingPersona] = await db
    .select()
    .from(user_persona)
    .where(eq(user_persona.user_id, user_id));

  const cacheKey = `user:me:${user_id}`;

  // update exiting user persona
  if (existingPersona) {
    await db
      .update(user_persona)
      .set({ role, focus, goal, onboarding_complete: true })
      .where(eq(user_persona.user_id, user_id));
    
    // Invalidate user cache after writing to DB
    await redis.del(cacheKey);

    logger.info({ module: "user", controller: "onboarding_v2", subController: "onboarding", userId: user_id }, "user persona updated");

    return res.status(200).json({
      success: true,
      msg: "User prersona updated successfully",
    });
  } else {
    await db.transaction(async (tx) => {
      // save new user persona
      await tx.insert(user_persona).values({
        role,
        focus,
        goal,
        user_id,
        onboarding_complete: true,
      });

      //  save user writing style with default value
      await tx.insert(writing_style).values({
        user_id,
        updated_at: new Date(),
      }).onConflictDoNothing()

      // save user preferences with default value
      await tx.insert(user_preferences).values({
        user_id,
        updated_at : new Date(),
      }).onConflictDoNothing()

      await tx.insert(user_schedule).values({
        user_id,
        updated_at : new Date(),
      }).onConflictDoNothing()
    });

    // Invalidate user cache after transaction commits
    await redis.del(cacheKey);

    logger.info({ module: "user", controller: "onboarding_v2", subController: "onboarding", userId: user_id }, "user onboarding completed");

    return res.status(201).json({
      success: true,
      msg: "Onboarding profile is completed",
    });
  }
};
