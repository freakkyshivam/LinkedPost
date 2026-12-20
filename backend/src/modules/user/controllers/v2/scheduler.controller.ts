import type { Request, Response } from "express";
import db from "../../../../db/db.js";
import { user_schedule } from "../../../../db/index.js";
import { eq } from "drizzle-orm";
import { scheduleValidator } from "../../../../shared/validators/v2/user-schedule.validator.js";
import { calculateNextRunAt } from "../../../automation/utils/calculate-next-run-time.js";
import logger from "../../../../shared/logger/logger.js";

export const getUserSchedule = async (req: Request, res: Response) => {
  const user_id = req.user?.id;
  if (!user_id) {
    logger.warn({ module: "user", controller: "schedular_v2", subController: "getUserSchedule" }, "unauthorized getUserSchedule attempt");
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
    logger.info({ module: "user", controller: "schedular_v2", subController: "getUserSchedule", userId: user_id }, "created default user schedule");
  } else {
    logger.info({ module: "user", controller: "schedular_v2", subController: "getUserSchedule", userId: user_id }, "fetched user schedule");
  }

  res.status(200).json({
    success: true,
    result: userSchedule,
  });
};

export const updateUserSchedule = async (req: Request, res: Response) => {
  const user_id = req.user?.id;
  if (!user_id) {
    logger.warn({ module: "user", controller: "schedular_v2", subController: "updateUserSchedule" }, "unauthorized updateUserSchedule attempt");
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const validationResult = await scheduleValidator.safeParseAsync(req.body);

  if (validationResult.error) {
    logger.warn({ module: "user", controller: "schedular_v2", subController: "updateUserSchedule", userId: user_id }, "user schedule validation failed");
    return res.status(400).json({
      success: false,
      msg: validationResult.error.flatten().fieldErrors,
    });
  }

  const { frequency, hour, minute, timezone, is_active } =
    validationResult.data;

  const [existing] = await db
  .select()
  .from(user_schedule)
  .where(eq(user_schedule.user_id, user_id));

if (!existing) {
  logger.warn({ module: "user", controller: "schedular_v2", subController: "updateUserSchedule", userId: user_id }, "user schedule not found");
  return res.status(404).json({
    success: false,
    msg: "Schedule not found",
  });
}

const newSchedule = {
  frequency: frequency ?? existing.frequency,
  hour: hour ?? existing.hour,
  minute: minute ?? existing.minute,
  timezone: timezone ?? existing.timezone,
  is_active: is_active ?? existing.is_active,
};

const scheduleChanged =
  frequency !== undefined ||
  hour !== undefined ||
  minute !== undefined ||
  timezone !== undefined;

  const updateData: any = {
    ...newSchedule
  };

   if(!newSchedule.is_active){
    updateData.next_run_at = null
   }else if(scheduleChanged || is_active){
        updateData.next_run_at = calculateNextRunAt(
          newSchedule.frequency!,
          newSchedule.hour!,
          newSchedule.minute!,
          newSchedule.timezone!
        )
   }

  await db
    .update(user_schedule)
    .set({
      ...updateData,
    })
    .where(eq(user_schedule.user_id, user_id));

  logger.info(
    { module: "user", controller: "schedular_v2", subController: "updateUserSchedule", userId: user_id, frequency: newSchedule.frequency, isActive: newSchedule.is_active },
    "user schedule updated"
  );

  return res.status(200).json({
    success: true,
    msg: "User schedule is updated",
  });
};
