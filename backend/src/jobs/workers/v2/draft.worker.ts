import { ModelError } from "../../../integrations/ai/models.js";
import { Worker, type Job } from "bullmq";
import redis from "../../../config/redis.js";
import db from "../../../db/db.js";
import {
  draft_tokens,
  posts_v2,
  user_preferences,
  users,
} from "../../../db/index.js";
import { and, eq } from "drizzle-orm";
import { generatePostContent } from "../../../modules/post/services/post.service.js";
import {
  generateDraftToken,
  hashDraftToken,
} from "../../../modules/post/services/token.service.js";
import { env } from "../../../config/env.js";
import { emailQueueV2 } from "../../queues/v2/email.queue.js";
import logger from "../../../shared/logger/logger.js";

const worker = new Worker(
  "draft-generation-v2",
  async (job: Job) => {
    const { user_id } = job.data;

    logger.info(
      { jobId: job.id, userId: user_id, module: "automation" , worker : "draft-generation-v2"},
      "draft generation job started",
    );

    const data = await generatePostContent(user_id);

    const [savedPost] = await db
      .insert(posts_v2)
      .values({
        user_id,
        status: "draft",
        generated_content: data.content,
      })
      .returning();

    if (!savedPost) {
      logger.error(
        { jobId: job.id, userId: user_id, module: "automation" ,worker : "draft-generation-v2"},
        "insert post returned no data",
      );
      throw new Error("INVALID_SAVED_POST_DATA");
    }

    logger.info(
      {
        jobId: job.id,
        userId: user_id,
        postId: savedPost.id,
        module: "automation",
        worker : "draft-generation-v2"
      },
      "draft post generated and saved into db",
    );

    const token = generateDraftToken();
    const hashToken = hashDraftToken(token);

    const [userPre] = await db
      .select()
      .from(user_preferences)
      .where(eq(user_preferences.user_id, user_id));

    const reviewWindowHours = userPre?.review_windows_hours ?? 24;

    await db.insert(draft_tokens).values({
      token_hash: hashToken,
      post_id: savedPost?.id,
      expires_at: new Date(Date.now() + reviewWindowHours * 60 * 60 * 1000),
      updated_at: new Date(),
    });

    const [user] = await db
      .select({ email: users.email, name: users.name })
      .from(users)
      .where(eq(users.id, user_id))
      .limit(1);

    if (!user) {
      logger.error(
        {
          jobId: job.id,
          userId: user_id,
          postId: savedPost.id,
          module: "automation",
          worker : "draft-generation-v2"
        },
        "user not found, review email not queued",
      );
      return;
    }

    const reviewUrl = `${env.CLIENT_URL}/review/${token}`;

    try {
      await emailQueueV2.add("review_draft", {
        type: "review_draft",
        to: user.email,
        name: user.name,
        reviewUrl,
        contentPreview: savedPost.generated_content,
        generatedAt: new Date().toLocaleDateString(),
      });
      logger.info(
        {
          jobId: job.id,
          userId: user_id,
          postId: savedPost.id,
          module: "automation",
          worker : "draft-generation-v2"
        },
        "review draft post email queued",
      );
    } catch (err: any) {
      logger.error(
        {
          jobId: job.id,
          userId: user_id,
          postId: savedPost.id,
          module: "automation",
          worker : "draft-generation-v2",
          err: err.message,
        },
        "CRITICAL: failed to queue review email — draft exists but user not notified",
      );
    }
  },
  {
    connection: redis,
  },
);

worker.on("completed", (job) => {
  logger.info(
    {
      jobId: job.id,
      userId: job?.data?.user_id,
      module: "automation",
      worker : "draft-generation-v2"
    },
    "draft generation job completed",
  );
});

worker.on("failed", async (job, err) => {
  if (err instanceof ModelError && job && job.attemptsMade >= (job.opts.attempts || 1)) {
    try {
      const [user] = await db.select().from(users).where(eq(users.id, job.data.user_id));
      if (user) await emailQueueV2.add("generation_failed", {
        type: "generation_failed", to: user.email, name: user.name, reason: err.message,
      });
    } catch {
      logger.error({ jobId: job.id }, "AI failure notification could not be queued");
    }
  }
  logger.error(
    {
      jobId: job?.id,
      userId: job?.data?.user_id,
      attemptsMade: job?.attemptsMade,
      module: "automation",
      worker : "draft-generation-v2",
      err: err.message,
      stack: err.stack,
    },
    "draft generation job failed",
  );
});
