import type { Request, Response } from "express";
import db from "../../../../db/db.js";
import { user_preferences } from "../../../../db/index.js";
import redis from "../../../../config/redis.js";
import { eq } from "drizzle-orm";

export const getUserPreferences = async (req: Request, res: Response) => {
  const user_id = req.user?.id;

  if (!user_id) {
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const [result] = await db
    .select()
    .from(user_preferences)
    .where(eq(user_preferences.user_id, user_id));

    return res.status(200).json({
        success : true,
        result
    })
};
