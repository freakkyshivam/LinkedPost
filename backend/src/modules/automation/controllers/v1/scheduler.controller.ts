 import type { Request, Response } from "express";
import { scheduler, topics } from "../../../../db/index.js";
import db from "../../../../db/db.js";
import {
  toCronExpression,
  getNextRunTime,
  toHumanReadable
} from "../../../../shared/utils/cron-utils.js";

import { eq, and } from "drizzle-orm";

export const setScheduler = async (req: Request, res: Response) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ success: false, msg: "Unauthorized" });
    }

    const topicId = req.params['id'] as string;

    if (!topicId) {
      return res.status(400).json({ success: false, msg: "Topic id is required" });
    }

    const { schedule_option, hour, minute } = req.body;

    const validOptions = ["daily", "every_2_days", "weekly", "weekdays"];

    if (!validOptions.includes(schedule_option)) {
      req.log.warn({ module: "automation", controller: "setScheduler", userId: req.user.id, topicId, schedule_option }, "invalid schedule option");
      return res.status(400).json({ success: false, msg: "Invalid schedule option" });
    }

    if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
      req.log.warn({ module: "automation", controller: "setScheduler", userId: req.user.id, topicId, hour, minute }, "invalid time");
      return res.status(400).json({ success: false, msg: "Invalid time" });
    }

    const cron_time = toCronExpression(schedule_option, hour, minute);
    const nextRun = getNextRunTime(hour, minute, schedule_option);

    await db
      .insert(scheduler)
      .values({
        user_id: req.user.id,
        topic_id: topicId,
        cron_time,
        schedule_option,
        hour,
        minute,
        is_active: true,
        next_run_time: nextRun,
      })
      .onConflictDoUpdate({
        target: scheduler.topic_id,
        set: {
          cron_time,
          schedule_option,
          hour,
          minute,
          is_active: true,
          next_run_time: nextRun,
        },
      });

    req.log.info({ module: "automation", controller: "setScheduler", userId: req.user.id, topicId, schedule_option, nextRun }, "schedule set");

    return res.json({
      success: true,
      msg: 'Schedule set',
      data: {
        schedule: toHumanReadable(schedule_option),
        time: `${hour}:${minute.toString().padStart(2, '0')}`,
        next_run: nextRun,
      }
    });
  } catch (error: any) {
    req.log.error({ module: "automation", controller: "setScheduler", userId: req.user?.id, err: error.message, stack: error.stack }, "set scheduler failed");
    return res.status(500).json({ success: false, msg: "Internal server error" });
  }
};


export const removeSchedule = async (req: Request, res: Response) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ success: false, msg: "Unauthorized" });
    }

    const topicId = req.params['id'] as string;

    const [updated] = await db
      .update(scheduler)
      .set({ is_active: false })
      .where(
        and(
          eq(scheduler.topic_id, topicId),
          eq(scheduler.user_id, req.user.id)
        )
      )
      .returning();

    if (!updated) {
      req.log.warn({ module: "automation", controller: "removeSchedule", userId: req.user.id, topicId }, "no matching schedule found to remove");
      return res.status(404).json({ success: false, msg: "Schedule not found" });
    }

    req.log.info({ module: "automation", controller: "removeSchedule", userId: req.user.id, topicId }, "schedule removed");

    return res.json({ success: true, msg: 'Schedule removed' });
  } catch (error: any) {
    req.log.error({ module: "automation", controller: "removeSchedule", userId: req.user?.id, err: error.message, stack: error.stack }, "remove scheduler failed");
    return res.status(500).json({ success: false, msg: "Internal server error" });
  }
};