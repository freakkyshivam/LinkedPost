import { ModelError } from "../../../integrations/ai/models.js";
import { Worker, type Job } from "bullmq";
import redis from "../../../config/redis.js";
import { generateContent } from "../../../modules/automation/services/v1/content-generation.service.js";
import db from "../../../db/db.js";
import { posts, topics, users } from "../../../db/index.js";
import { publishToLinkedIn } from "../../../modules/automation/services/linkedin-publish.service.js";
import { getLinkedInPostUrl } from "../../../integrations/social/linkedin/linkedin.publisher.js";
import { eq, sql } from "drizzle-orm";
import { emailQueueV2 } from "../../queues/v2/email.queue.js";
import { emailQueue } from "../../queues/v1/email.queue.js";
import logger from "../../../shared/logger/logger.js";
export interface PostJobData {
  userId: string;
  topicId: string;
  topicName: string;
  aiProvider: string;
  encryptedAiKey: string;
  modelName?: string | null;
  dayNumber: number;
}

 

const worker = new Worker<PostJobData>(
  "post-generation",
  async (job: Job<PostJobData>) => {
    const {
      userId,
      topicId,
      topicName,
      aiProvider,
      encryptedAiKey,
      dayNumber,
    } = job.data;

     logger.info({ jobId: job.id, userId, topicId, module: "automation", worker: "post-generation-v1" }, "post generation job started")

    //   Generate content
    const content = await generateContent(
      topicName,
      dayNumber,
      aiProvider,
      encryptedAiKey,
      userId,
      job.data.modelName,
    );

     logger.info({ jobId: job.id, userId, topicId, module: "automation", worker: "post-generation-v1" }, "content generated");


    const [savedPost] = await db
      .insert(posts)
      .values({
        user_id: userId,
        topic_id: topicId,
        content,
        status: "pending", 
        updated_at: new Date(),
      })
      .returning();

        if (!savedPost) {
      logger.error({ jobId: job.id, userId, topicId, module: "automation", worker: "post-generation-v1" }, "post insert returned no data");
      throw new Error("INVALID_SAVED_POST_DATA");
    }

    logger.info({ jobId: job.id, userId, topicId, postId: savedPost.id, module: "automation", worker: "post-generation-v1" }, "post saved as pending");

    //   Publish to LinkedIn
   const data = await publishToLinkedIn(userId, content);
    //  Update to completed
    await db
      .update(posts)
      .set({
        status: "posted",
        posted_at: new Date(),
      })
      .where(eq(posts.id, savedPost!.id));

    //  Increment post_count
    await db
      .update(topics)
      .set({ post_count: sql`${topics.post_count} + 1` })
      .where(eq(topics.id, topicId));

    

    logger.info({ jobId: job.id, userId, topicId, postId: savedPost.id, module: "automation", worker: "post-generation-v1" }, "published successfully");

  const [user] = await db.select().from(users).where(eq(users.id, job.data.userId)).limit(1);

      if (!user) {
      logger.error({ jobId: job.id, userId, topicId, postId: savedPost.id, module: "automation", worker: "post-generation-v1" }, "user not found, success email not queued");
      return;
    }
      
      const postUrl = getLinkedInPostUrl(data.id)

    try {
      await emailQueue.add("post_success", {
        type: "post_success",
        to: user.email,
        name: user.name,
        topicName,
        contentPreview: content,
        publishedAt: new Date().toLocaleDateString(),
        postUrl,
      });
      logger.info({ jobId: job.id, userId, topicId, postId: savedPost.id, module: "automation", worker: "post-generation-v1" }, "success email queued");
    } catch (err: any) {
      logger.error({ jobId: job.id, userId, topicId, postId: savedPost.id, module: "automation", worker: "post-generation-v1", err: err.message }, "failed to queue success email");
    }

  },
  {
    connection: redis,
    settings: {
      backoffStrategy: (attemptsMade: number) => {
        if (attemptsMade === 1) return 30 * 60 * 1000; // 30 minutes
        if (attemptsMade === 2) return 24 * 60 * 60 * 1000; // 24 hours
        return 0;
      },
    },
  },
);

worker.on("completed", (job) => {
  logger.info({ jobId: job.id, userId: job.data?.userId, topicId : job?.data?.topicId, module: "automation", worker: "post-generation-v1" }, "post generation job completed");
});

worker.on("failed", async (job, err) => {
  logger.error(
    {
      jobId: job?.id,
      userId: job?.data?.userId,
      topicId : job?.data?.topicId,
      attemptsMade: job?.attemptsMade,
      module: "automation",
      worker: "post-generation-v1",
      err: err.message,
      stack: err.stack,
    },
    "post generation job failed",
  );

  if (job && job.attemptsMade >= (job.opts.attempts ?? 3)) {
     const { userId, topicName, topicId } = job.data;

    if (err instanceof ModelError) {
      // Generation failed before a post was inserted. Never mark past posts failed.
      try {
        const [user] = await db.select().from(users).where(eq(users.id, userId));
        if (user) await emailQueueV2.add("generation_failed", {
          type: "generation_failed", to: user.email, name: user.name, reason: err.message,
        });
      } catch {
        logger.error({ userId }, "AI failure notification could not be queued");
      }
      return;
    }

    const [updatedPost] = await db
      .update(posts)
      .set({ status: "failed" })
      .where(eq(posts.user_id, job.data.userId))
      .returning();

         if (!updatedPost) {
      logger.error({ jobId: job.id, userId, topicId, module: "automation", worker: "post-generation-v1" }, "could not mark post as failed — post not found");
      return;
    }
      
     const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);

    if (!user) {
      logger.error({ jobId: job.id, userId,topicId, module: "automation", worker: "post-generation-v1" }, "post marked failed but user not found for notification");
      return;
    }

     try {
      await emailQueue.add("post_failed", {
        type: "post_failed",
        to: user.email,
        name: user.name,
        topicName,
        contentPreview: updatedPost.content,
        attemptedAt: new Date().toLocaleDateString(),
      });
      logger.info({ jobId: job.id, userId,topicId, module: "automation", worker: "post-generation-v1" }, "failure email queued after max attempts");
    } catch (emailErr: any) {
      logger.error({ jobId: job.id, userId,topicId, module: "automation", worker: "post-generation-v1", err: emailErr.message }, "failed to queue failure email");
    }
  }
});

export default worker;
