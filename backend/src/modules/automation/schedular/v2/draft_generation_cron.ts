import cron from "node-cron";
import db from "../../../../db/db.js";
import { user_schedule } from "../../../../db/index.js";
import { and, lte, eq, or, isNull } from "drizzle-orm";
import { draftGenerationQueue } from "../../queue/v2/draft/draft.queue.js";
import { calculateNextRunAt } from "../../utils/calculateNextRunTime.js";

export const startDraftGenerationCron = async () => {
  let timeZone;
  const task = cron.schedule(
    "* * * * *",
    async () => {
      console.log(
        "🕒 Draft generation cron checking for new draft generation on schedule",
      );

      try {
        const dueSchedule = await db
          .select()
          .from(user_schedule)
          .where(
            and(
              or(
                lte(user_schedule.next_run_at, new Date()),
                isNull(user_schedule.next_run_at),
              ),
              eq(user_schedule.is_active, true),
            ),
          );


        if (!dueSchedule || dueSchedule.length == 0) {
          // do nothing
          // or save in logging
          console.log("No due jobs find in draft generation");

          return;
        }

        console.log("Find due jobs in draft generation : ", dueSchedule.length);

        const now = new Date();
        for (const schedule of dueSchedule) {
          await draftGenerationQueue.add(
            "generate",
            {
              user_id: schedule.user_id,
            },
            { jobId: `gen_${schedule.user_id}_${now.toDateString()}` },
          );

          console.log(
            "Job added ",
            `gen_${schedule.user_id}_${now.toDateString()}`,
          );

          timeZone = schedule.timezone;
          const nextRun = calculateNextRunAt(
            schedule.frequency!,
            schedule.hour!,
            schedule.minute!,
            schedule.timezone!,
          );

          await db
            .update(user_schedule)
            .set({
              last_run_at: new Date(),
              next_run_at: nextRun,
              updated_at: new Date(),
            })
            .where(and(eq(user_schedule.id, schedule.id)));
        }
      } catch {
        // log error
        return;
      }
    },
    {
      timezone: timeZone!,
      noOverlap: true,
    },
  );

  task.on("execution:finished", (ctx: any) => {
    console.log(
      `done in ${ctx?.execution?.finishedAt - ctx?.execution?.startedAt}ms`,
    );
  });

  task.on("execution:failed", (ctx: any) => {
    console.error("failed:", ctx.execution?.error?.message);
  });
};
