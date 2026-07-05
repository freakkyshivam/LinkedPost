import type { Request, Response } from "express";
import db from "../../../../db/db.js";
import { user_schedule } from "../../../../db/index.js";
import { eq } from "drizzle-orm";
import { scheduleValidator } from "../../../../shared/validators/v2/user_schedule.validator.js";

export const getUserSchedule = async (req: Request, res: Response) => {
  const user_id = req.user?.id;
  if (!user_id) {
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  let [userSchedule] = await db
    .select()
    .from(user_schedule)
    .where(eq(user_schedule.user_id, user_id));

  if (!userSchedule) {
    [userSchedule] = await db
      .insert(user_schedule)
      .values({
        user_id,
        updated_at: new Date(),
      })
      .returning();
  }

  res.status(200).json({
    success: true,
    result: userSchedule,
  });
};

export const updateUserSchedule = async (req: Request, res: Response) => {
  const user_id = req.user?.id;
  if (!user_id) {
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const validationResult = await scheduleValidator.safeParseAsync(req.body);

  if (validationResult.error) {
    return res.status(400).json({
      success: false,
      msg: validationResult.error.flatten().fieldErrors,
    });
  }

  const { frequency, hour, minute, timezone, is_active } =
    validationResult.data;

  const updateData: any = {};

  if (frequency) updateData.frequency = frequency;
  if (hour !== undefined) updateData.hour = hour;
  if (minute !== undefined) updateData.minute = minute;
  if (timezone) updateData.timezone = timezone;
  if (is_active !== undefined) updateData.is_active = is_active;

  await db
    .update(user_schedule)
    .set({
      ...updateData,
    })
    .where(eq(user_schedule.user_id, user_id));

  return res.status(200).json({
    success: true,
    msg: "User schedule is updated",
  });
};
