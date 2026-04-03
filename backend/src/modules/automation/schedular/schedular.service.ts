import type { Request, Response } from "express";
import cron from "node-cron";
import db from "../../../db/db.js";
import { scheduler, keys, topics } from "../../../db/index.js";
import { eq, lte, and } from "drizzle-orm";
import { postQueue } from "../queue/queue.js";
import { getNextRunTime } from "../../../shared/utils/cron_utils.js";

export const startSchedular = async () => {
  // run cron job on every min
  cron.schedule("* * * * *", async () => {
    console.log("🕐 Scheduler checking for due jobs...");

    try {
      // fetch due schedule
      const dueSchedule = await db
        .select()
        .from(scheduler)
        .where(
          and(
            eq(scheduler.is_active, true),
            lte(scheduler.next_run_time, new Date()),
          ),
        );

      if (dueSchedule.length === 0) {
        console.log("🔸 No due schedule found");
        return;
      }

      console.log(`🔹Found ${dueSchedule.length} due schedult`);

      for (const schedule of dueSchedule) {
        // find topic using id
        const [topic] = await db
          .select()
          .from(topics)
          .where(
            and(
              eq(topics.id, schedule.topic_id),
              eq(topics.user_id, schedule.user_id),
            ),
          )
          .limit(1);

        if (!topic) continue;

        // check expiry of topic
        if (topic.expiry_till < new Date()) {
          console.log(
            `⌚ Topic ${topic.topic_name} expired -- Deactivating schedule`,
          );
          await db
            .update(scheduler)
            .set({
              is_active: false,
            })
            .where(eq(scheduler.id, schedule.id));

          continue;
        }

        // Find AI api key and linkedin api
        const [userKeys] = await db
          .select()
          .from(keys)
          .where(eq(keys.user_id, schedule.user_id));

        // check api key exists
        if (!userKeys?.ai_api_key || !userKeys?.linkedin_api_key) {
          console.warn(`⚠️ No keys for user ${schedule.user_id} — skipping`);
          continue;
        }

        // save due schedule to queue

        await postQueue.add("generate-post", {
          userId: schedule.user_id,
          topicId: schedule.topic_id,
          topicName: topic.topic_name,
          seriesName: topic.series_name,
          dayNumber: (topic.post_count ?? 0) + 1,
          aiProvider: userKeys.ai_key_type,
          encryptedAiKey: userKeys.ai_api_key,
          encryptedLinkedinKey: userKeys.linkedin_api_key,
        });

        console.log(`✅ Job queued for topic: ${topic.topic_name}`)

        // get next run time of schedular
        const nextRun = getNextRunTime(schedule.hour, schedule.minute, schedule.schedule_option);

        // update schedular for next run time
        await db.update(scheduler).set({
            last_run_time : new Date(),
            next_run_time : nextRun
        }).where(eq(scheduler.id, schedule.id));

        console.log(`⏭️ Next run for ${topic.topic_name}: ${nextRun.toISOString()}`)
      }
    } catch (error) {
      console.error("🔴 Scheduler error:", error);
    }
  });
  console.log("✅ Scheduler started");
};
