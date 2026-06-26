import type { Request, Response } from "express";
import db from "../../../../db/db.js";
import { user_preferences } from "../../../../db/index.js";
import redis from "../../../../config/redis.js";
import { eq } from "drizzle-orm";
import { userPreferencesValidator } from "../../../../shared/validators/v2/user_preferences.validator.js";

// get user preferences
export const getUserPreferences = async (req: Request, res: Response) => {
  const user_id = req.user?.id;

  if (!user_id) {
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const cacheKey = `user:preferences:${user_id}`;

  const cacheRes = await redis.get(cacheKey);

  if (cacheRes) {
    return res.status(200).json({
      success: true,
      result: JSON.parse(cacheRes),
    });
  }

  const [result] = await db
    .select()
    .from(user_preferences)
    .where(eq(user_preferences.user_id, user_id));

  await redis.set(cacheKey, JSON.stringify(result), "EX", 300);

  return res.status(200).json({
    success: true,
    result,
  });
};

// update user preferences
export const updateUserPreferences = async (req: Request, res: Response) => {
  const user_id = req.user?.id;

  if (!user_id) {
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const validationResult = await userPreferencesValidator.safeParseAsync(
    req.body,
  );

  if (validationResult.error) {
    return res.status(400).json({
      success: false,
      msg: validationResult.error.flatten().fieldErrors,
    });
  }

  const {
    auto_publish_enabled,
    email_notification_enabled,
    review_windows_hours,
  } = validationResult.data;

  const updateData: any = {};

  if (auto_publish_enabled !== undefined)
    updateData.auto_publish_enabled = auto_publish_enabled;
  if (email_notification_enabled !== undefined)
    updateData.email_notification_enabled = email_notification_enabled;
  if (review_windows_hours)
    updateData.review_windows_hours = review_windows_hours;

  await db
    .update(user_preferences)
    .set({
      ...updateData,
      updated_at: new Date(),
    })
    .where(eq(user_preferences.user_id, user_id));

    const cacheKey = `user:preferences:${user_id}`;
    await redis.del(cacheKey)

  return res.status(200).json({
    success: true,
    msg: "User preferences updated",
  });
};
