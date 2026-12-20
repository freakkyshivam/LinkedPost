import type { Request, Response } from "express";
import db from "../../../../db/db.js";
import { user_preferences } from "../../../../db/index.js";
import redis from "../../../../config/redis.js";
import { eq } from "drizzle-orm";
import { userPreferencesValidator } from "../../../../shared/validators/v2/user-preferences.validator.js";
import logger from "../../../../shared/logger/logger.js";

// get user preferences
export const getUserPreferences = async (req: Request, res: Response) => {
  const user_id = req.user?.id;

  if (!user_id) {
    logger.warn({ module: "user", controller: "preferences_v2", subController: "getUserPreferences" }, "unauthorized getUserPreferences attempt");
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const cacheKey = `user:preferences:${user_id}`;

  const cacheRes = await redis.get(cacheKey);

  if (cacheRes) {
    logger.debug({ module: "user", controller: "preferences_v2", subController: "getUserPreferences", userId: user_id }, "user preferences cache hit");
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
  logger.info({ module: "user", controller: "preferences_v2", subController: "getUserPreferences", userId: user_id }, "fetched user preferences");

  return res.status(200).json({
    success: true,
    result,
  });
};

// update user preferences
export const updateUserPreferences = async (req: Request, res: Response) => {
  const user_id = req.user?.id;

  if (!user_id) {
    logger.warn({ module: "user", controller: "preferences_v2", subController: "updateUserPreferences" }, "unauthorized updateUserPreferences attempt");
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const validationResult = await userPreferencesValidator.safeParseAsync(
    req.body,
  );

  if (validationResult.error) {
    logger.warn({ module: "user", controller: "preferences_v2", subController: "updateUserPreferences", userId: user_id }, "user preferences validation failed");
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

  logger.info({ module: "user", controller: "preferences_v2", subController: "updateUserPreferences", userId: user_id }, "user preferences updated");

  return res.status(200).json({
    success: true,
    msg: "User preferences updated",
  });
};
