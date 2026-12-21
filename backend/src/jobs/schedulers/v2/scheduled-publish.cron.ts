import cron from "node-cron";
import db from "../../../db/db.js";
import { posts_v2, users } from "../../../db/index.js";
import { and, eq, lte, isNull } from "drizzle-orm";
import { autoPublishQueue } from "../../queues/v2/auto-publish.queue.js";
import { emailQueueV2 } from "../../queues/v2/email.queue.js";
import logger from "../../../shared/logger/logger.js";

export const startScheduledPublishCron = async () => {
  // run every minute
  cron.schedule("* * * * *", async () => {
    logger.info(
      { module: "automation", cron: "scheduled-publish" },
      "scheduled publish cron checking for due posts",
    );

    try {
      // Find all posts where schedule_at has passed and status is still "scheduled"
      const duePosts = await db
        .select()
        .from(posts_v2)
        .where(
          and(
            eq(posts_v2.status, "scheduled"),
            lte(posts_v2.schedule_at, new Date()),
            isNull(posts_v2.deleted_at),
          ),
        );

      if (!duePosts || duePosts.length === 0) {
        logger.info(
          { module: "automation", cron: "scheduled-publish" },
          "no due posts found",
        );
        return;
      }

      logger.info(
        {
          module: "automation",
          cron: "scheduled-publish",
          count: duePosts.length,
        },
        "due posts found",
      );

      for (const post of duePosts) {
        try {
          // Update status to "draft" so the auto-publish worker picks it up
          const [changed] = await db
            .update(posts_v2)
            .set({ status: "draft", updated_at: new Date() })
            .where(and(eq(posts_v2.id, post.id), eq(posts_v2.status, "scheduled"), isNull(posts_v2.deleted_at))).returning();
          if (!changed) continue;

          // Queue the publish job (reuses auto-publish worker)
          await autoPublishQueue.add(
            "scheduled_publish",
            { post_id: post.id, user_id: post.user_id },
            { jobId: `sched_${post.id}` },
          );

          logger.info(
            {
              module: "automation",
              cron: "scheduled-publish",
              postId: post.id,
              userId: post.user_id,
              scheduledAt: post.schedule_at,
            },
            "queued scheduled publish",
          );
        } catch (err: any) {
          logger.error(
            {
              module: "automation",
              cron: "scheduled-publish",
              postId: post.id,
              userId: post.user_id,
              err: err.message,
              stack: err.stack,
            },
            "error processing scheduled post",
          );

          try {
            // Mark post as failed if queuing errors
            const [changed] = await db
              .update(posts_v2)
              .set({ status: "failed", updated_at: new Date() })
              .where(and(eq(posts_v2.id, post.id), eq(posts_v2.status, "draft"), isNull(posts_v2.deleted_at))).returning();
            if (!changed) continue;

            // fetch user details
            const [user] = await db
              .select()
              .from(users)
              .where(eq(users.id, post.user_id))
              .limit(1);

            // send failed post email if user exists
            if (user) {
              emailQueueV2.add("post_failed_v2", {
                type: "post_failed_v2",
                name: user.name,
                to: user.email,
                contentPreview: post.edited_content ?? post.generated_content,
                attemptedAt: new Date().toLocaleString(),
              });
			  
              logger.info(
                {
                  module: "automation",
                  cron: "scheduled-publish",
                  postId: post.id,
                  userId: post.user_id,
                },
                "failure email queued",
              );

            } else {
              logger.warn(
                {
                  module: "automation",
                  cron: "scheduled-publish",
                  postId: post.id,
                  userId: post.user_id,
                },
                "user not found, failure email not sent",
              );
            }
          } catch (cleanupErr: any) {
            logger.error(
              {
                module: "automation",
                cron: "scheduled-publish",
                postId: post.id,
                userId: post.user_id,
                err: cleanupErr.message,
              },
              "failed to mark post as failed / send failure email",
            );
          }
        }
      }
    } catch (error: any) {
      logger.error(
        {
          module: "automation",
          cron: "scheduled-publish",
          err: error.message,
          stack: error.stack,
        },
        "scheduled publish cron error",
      );
    }
  });

  logger.info(
    { module: "automation", cron: "scheduled-publish" },
    "scheduled publish cron started",
  );
};
