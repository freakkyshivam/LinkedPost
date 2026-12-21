import cron from "node-cron";
import db from "../../../db/db.js";
import {
  posts_v2,
  draft_tokens,
  user_preferences,
} from "../../../db/index.js";
import { and, eq, lte, isNull } from "drizzle-orm";
import { autoPublishQueue } from "../../queues/v2/auto-publish.queue.js";
import logger from "../../../shared/logger/logger.js";

export const startAutoPublishCron = async () => {
  // run every minute
  const task = cron.schedule("* * * * *", async () => {
    logger.info(
      { module: "automation", cron: "auto-publish" },
      "auto publish checking expired draft tokens",
    );

    try {
      const dueTokens = await db
        .select()
        .from(draft_tokens)
        .where(
          and(
            eq(draft_tokens.used, false),
            lte(draft_tokens.expires_at, new Date()),
          ),
        );

      if (!dueTokens || dueTokens.length === 0) {
        logger.info(
          { module: "automation", cron: "auto-publish" },
          "no due tokens found",
        );
        return;
      }

      logger.info(
        { module: "automation", cron: "auto-publish", count: dueTokens.length },
        "found due tokens",
      );

      for (const token of dueTokens) {
        try {
          const [post] = await db
            .select()
            .from(posts_v2)
            .where(and(eq(posts_v2.id, token.post_id), eq(posts_v2.status, "draft"), isNull(posts_v2.deleted_at)));

          if (!post) {
            // mark token used to avoid re-processing
            await db
              .update(draft_tokens)
              .set({ used: true, used_at: new Date(), updated_at: new Date() })
              .where(eq(draft_tokens.id, token.id));
            logger.warn(
              {
                postId: token.post_id,
                module: "automation",
                cron: "auto-publish",
              },
              "post data not found - skipping",
            );
            continue;
          }

          const [pref] = await db
            .select()
            .from(user_preferences)
            .where(eq(user_preferences.user_id, post.user_id));

          if (!pref) {
            logger.warn(
              {
                userId: post.user_id,
                postId: post.id,
                module: "automation",
                cron: "auto-publish",
              },
              "user prefrences not found",
            );
          }

          const autoPublish = pref?.auto_publish_enabled ?? false;

          if (autoPublish) {
            // queue publish job
            await autoPublishQueue.add(
              "auto_publish",
              { post_id: post.id, user_id: post.user_id },
              { jobId: `auto_${post.id}` },
            );

            logger.info(
              {
                userId: post.user_id,
                postId: post.id,
                module: "automation",
                cron: "auto-publish",
              },
              "auto publish job queued",
            );

            // mark token used
            await db
              .update(draft_tokens)
              .set({ used: true, used_at: new Date(), updated_at: new Date() })
              .where(eq(draft_tokens.id, token.id));
          } else {
            // archive the post instead of publishing
            await db
              .update(posts_v2)
              .set({ status: "archived", updated_at: new Date() })
              .where(and(eq(posts_v2.id, post.id), eq(posts_v2.status, "draft"), isNull(posts_v2.deleted_at)));

            await db
              .update(draft_tokens)
              .set({ used: true, used_at: new Date(), updated_at: new Date() })
              .where(eq(draft_tokens.id, token.id));

            logger.info(
              {
                userId: post.user_id,
                postId: post.id,
                module: "automation",
                cron: "auto-publish",
              },
              "post is archived - auto publish disabled",
            );
          }
        } catch (err: any) {
          logger.error(
            { module: "automation", cron: "auto-publish", err: err.message },
            "error processing expired draft token",
          );
        }
      }
    } catch (err: any) {
      logger.error(
        { module: "automation", cron: "auto-publish", err: err.message },
        "auto publish cron error",
      );
    }
  });

   task.on("execution:finished", (ctx: any) => {
      logger.info(
        { module: "automation", cron: "auto-publish", durationMs: ctx?.execution?.finishedAt - ctx?.execution?.startedAt },
        "cron execution finished",
      );
    });
  
    task.on("execution:failed", (ctx: any) => {
      logger.error(
        { module: "automation", cron: "auto-publish", err: ctx.execution?.error?.message },
        "cron execution failed",
      );
    });

  logger.info(
    { module: "automation", cron: "auto-publish" },
    "auto publish cron started",
  );
};
