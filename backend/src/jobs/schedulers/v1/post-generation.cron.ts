import type { Request, Response } from "express";
import cron from "node-cron";
import db from "../../../db/db.js";
import { scheduler, keys, topics } from "../../../db/index.js";
import { eq, lte, and } from "drizzle-orm";
import { postQueue } from "../../queues/v1/post-generation.queue.js";
import { getNextRunTime } from "../../../shared/utils/cron-utils.js";
import logger from "../../../shared/logger/logger.js";

export const startSchedular = async () => {
  cron.schedule("* * * * *", async () => {
    logger.info({ module: "automation", worker: "scheduler-cron-v1" }, "scheduler checking for due jobs");

    try {
      const dueSchedule = await db
        .select()
        .from(scheduler)
        .where(and(eq(scheduler.is_active, true), lte(scheduler.next_run_time, new Date())));

      if (dueSchedule.length === 0) {
        logger.info({ module: "automation", worker: "scheduler-cron-v1" }, "no due schedules found");
        return;
      }

      logger.info({ module: "automation", worker: "scheduler-cron-v1", count: dueSchedule.length }, "due schedules found");

      for (const schedule of dueSchedule) {
        try {
          const [topic] = await db
            .select()
            .from(topics)
            .where(and(eq(topics.id, schedule.topic_id), eq(topics.user_id, schedule.user_id)))
            .limit(1);

          if (!topic) {
            logger.warn({ module: "automation", worker: "scheduler-cron-v1", scheduleId: schedule.id, userId: schedule.user_id }, "topic not found, skipping");
            continue;
          }

          if (topic.expiry_till < new Date()) {
            logger.info({ module: "automation", worker: "scheduler-cron-v1", scheduleId: schedule.id, topicId: topic.id, userId: schedule.user_id }, "topic expired, deactivating schedule");
            await db.update(scheduler).set({ is_active: false }).where(eq(scheduler.id, schedule.id));
            continue;
          }

          const [userKeys] = await db
            .select()
            .from(keys)
            .where(eq(keys.user_id, schedule.user_id))
            .limit(1);

          if (!userKeys?.ai_api_key) {
            logger.warn({ module: "automation", worker: "scheduler-cron-v1", scheduleId: schedule.id, userId: schedule.user_id }, "no AI key found, skipping");
            continue;
          }

          await postQueue.add("generate-post", {
            userId: schedule.user_id,
            topicId: schedule.topic_id,
            topicName: topic.topic_name,
            dayNumber: (topic.post_count ?? 0) + 1,
            aiProvider: userKeys.ai_key_provider,
            encryptedAiKey: userKeys.ai_api_key,
            modelName: userKeys.model_name,
          });

          logger.info({ module: "automation", worker: "scheduler-cron-v1", scheduleId: schedule.id, topicId: topic.id, userId: schedule.user_id }, "job queued");

          const nextRun = getNextRunTime(schedule.hour, schedule.minute, schedule.schedule_option);

          await db.update(scheduler).set({
            last_run_time: new Date(),
            next_run_time: nextRun,
          }).where(eq(scheduler.id, schedule.id));

          logger.info({ module: "automation", worker: "scheduler-cron-v1", scheduleId: schedule.id, topicId: topic.id, nextRun }, "next run time updated");

        } catch (innerError: any) {
          logger.error(
            { module: "automation", worker: "scheduler-cron-v1", scheduleId: schedule.id, userId: schedule.user_id, err: innerError.message, stack: innerError.stack },
            "failed to process individual schedule"
          );
          
        }
      }
    } catch (error: any) {
      logger.error({ module: "automation", worker: "scheduler-cron-v1", err: error.message, stack: error.stack }, "scheduler cron job failed");
    }
  });

  logger.info({ module: "automation", worker: "scheduler-cron-v1" }, "scheduler started");
};