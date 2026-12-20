import cron from "node-cron";
import db from "../../../db/db.js";
import { user_schedule } from "../../../db/index.js";
import { and, lte, eq, or, isNull } from "drizzle-orm";
import { draftGenerationQueue } from "../../queues/v2/draft.queue.js";
import { calculateNextRunAt } from "../../../modules/automation/utils/calculate-next-run-time.js";
import logger from "../../../shared/logger/logger.js";

export const startDraftGenerationCron = async () => {
 
  const task = cron.schedule(
    "* * * * *",
    async () => {
       
      logger.info({module : "automation", cron : "draft-generation-v2"}, "draft generation cron checking for new draft generation on schedule")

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
       logger.info({module : "automation", cron : "draft-generation-v2"}, "no due schedule found")
          return;
        }

 

          logger.info({count : dueSchedule.length, module : "automation", cron : "draft-generation-v2"}, "due scheduled found")

        const now = new Date();

        for (const schedule of dueSchedule) {

          try {
               await draftGenerationQueue.add(
            "generate",
            {
              user_id: schedule.user_id,
            },
            { jobId: `gen_${schedule.user_id}_${now.toDateString()}` },
          );

          logger.info({userId : schedule.user_id, module : "automation", cron : "draft-generation-v2"}, "draft generation job queued")
           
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

            logger.info({ module: "automation", cron: "draft-generation-v2", userId: schedule.user_id, scheduleId: schedule.id, nextRun }, "next run time updated");
          } catch (innerErr : any) {
            logger.error(
              { module: "automation", cron: "draft-generation-v2", userId: schedule.user_id, scheduleId: schedule.id, err: innerErr.message, stack: innerErr.stack },
              "failed to process individual schedule",
            );
          }
  

        }
      } catch(err : any) {
        logger.error({module : "automation", cron : "draft-generation-v2", err : err.message, stack: err.stack}, "draft generation cron error")
        return;
      }
      
    },
    {
      noOverlap: true,
    },
  );

   task.on("execution:finished", (ctx: any) => {
    logger.info(
      { module: "automation", cron: "draft-generation-v2", durationMs: ctx?.execution?.finishedAt - ctx?.execution?.startedAt },
      "cron execution finished",
    );
  });

  task.on("execution:failed", (ctx: any) => {
    logger.error(
      { module: "automation", cron: "draft-generation-v2", err: ctx.execution?.error?.message },
      "cron execution failed",
    );
  });

   logger.info({ module: "automation", cron: "draft-generation-v2" }, "draft generation cron started");
};
