import { Worker, type Job } from "bullmq";
import redis from "../../../config/redis.js";
import db from "../../../db/db.js";
import { posts_v2, userInsights, users } from "../../../db/index.js";
import { and, eq } from "drizzle-orm";
import { publishToLinkedIn } from "../../../modules/automation/services/linkedin-publish.service.js";
import { getLinkedInPostUrl } from "../../../integrations/social/linkedin/linkedin.publisher.js";
import { emailQueueV2 } from "../../queues/v2/email.queue.js";
import { saveUserInsights } from "../../../modules/automation/services/insights.service.js";
import { insightsQueue } from "../../queues/v2/user-insights.queue.js";
import logger from "../../../shared/logger/logger.js";

const worker = new Worker(
  "auto-publish-v2",
  async (job: Job) => {
    const { post_id } = job.data;

    logger.info(
      {
        jobId: job.id,
        postId: post_id,
        module: "automation",
        worker: "auto-publish-v2",
      },
      "auto publish worker job started",
    );

    const [postData] = await db
      .select()
      .from(posts_v2)
      .where(and(eq(posts_v2.id, post_id), eq(posts_v2.status, "draft")));

    if (!postData) {
      logger.error(
        {
          jobId: job.id,
          postId: post_id,
          module: "automation",
          worker: "auto-publish-v2",
        },
        "post data not found ",
      );
      throw new Error("INVALID_POSTDATA");
    }

    const content = postData.edited_content ?? postData.generated_content;

    const data = await publishToLinkedIn(postData.user_id, content);

    await db
      .update(posts_v2)
      .set({
        linkedin_post_urn: data.id,
        published_content: content,
        status: "published",
        published_at: new Date(),
      })
      .where(
        and(eq(posts_v2.id, post_id), eq(posts_v2.user_id, postData.user_id)),
      );

    logger.info(
      {
        jobId: job.id,
        postId: post_id,
        userId: postData.user_id,
        module: "automation",
        worker: "auto-publish-v2",
      },
      "post published to linkedin",
    );

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, postData.user_id))
      .limit(1);

    if (!user) {
      logger.error(
        {
          jobId: job.id,
          postId: post_id,
          module: "automation",
          worker: "auto-publish-v2",
        },
        "user not found after publish",
      );
      throw new Error("USER_NOT_FOUND");
    }

    // user insights queue
    try {
      await insightsQueue.add("user_insights", {
        user_id: user.id,
        generated_content: postData.generated_content,
        edited_content: postData?.edited_content!,
        published_content: content,
      });
      logger.info(
        {
          jobId: job.id,
          postId: post_id,
          userId: user.id,
          module: "automation",
          worker: "auto-publish-v2",
        },
        "insights job queued",
      );
    } catch (err: any) {
      logger.error(
        {
          jobid: job.id,
          postId: post_id,
          userId: user.id,
          module: "automation",
          worker: "auto-publish-v2",
          err: err.message,
        },
        " insights job queued error",
      );
    }

    try {
      await emailQueueV2.add("post_success_v2", {
      type: "post_success_v2",
      name: user.name,
      to: user.email,
      contentPreview: content,
      publishedAt: new Date().toLocaleString(),
      postUrl: getLinkedInPostUrl(data.id, { trailingSlash: true }),
    });

    logger.info({jobId : job.id, postId : post_id, userId : user.id, module : "automation", worker : "auto-publish-v2"}, "success email queued")
    } catch (err : any) {
      logger.error({jobId : job.id, postId : post_id, userId : user.id, module : "automation", worker : "auto-publish-v2"}, "success email queued error")
    }

  },
  { connection: redis },
);

worker.on("completed", (job) => {
   logger.info({jobId : job.id, postId : job?.data?.post_id, module : "automation", worker : "auto-publish-v2"}, "auto publish job completed")
});

worker.on("failed", async (job, err) => {
   logger.error(
    {
      jobId: job?.id,
      postId: job?.data?.post_id,
      attemptsMade: job?.attemptsMade,
      module: "automation",
      worker: "auto-publish-v2",
      err: err.message,
      stack: err.stack,
    },
    "auto publish job failed",
  );

  if (job && job.attemptsMade >= 3) {

    const failedPostId = job.data.post_id;

    await db.transaction(async (tx) => {

      const [postData] = await tx
        .update(posts_v2)
        .set({
          status: "failed",
          updated_at: new Date(),
        })
        .where(
          and(eq(posts_v2.user_id, job.data.user_id), eq(posts_v2.id, failedPostId)),
        )
        .returning();

        if(!postData){
          logger.error({jobId : job.id, postId : failedPostId, module : "automation", worker : "auto-publish-v2"}, "could not mark post as failed - post not found");
          return;
        }

        const [user] = await tx
          .select()
          .from(users)
          .where(eq(users.id, postData.user_id));

          if (!user) {
        logger.error({ jobId: job.id, postId: failedPostId, module: "automation", worker : "auto-publish-v2" }, "post marked failed but user not found for notification");
        return;
      }
        
      try {
        await emailQueueV2.add("post_failed_v2", {
            type: "post_failed_v2",
            name: user.name,
            to: user.email,
            contentPreview: postData.generated_content,
            attemptedAt: new Date().toLocaleString(),
          });
          logger.info({jobId : job.id, postId : failedPostId, userId : user.id, module : "'automation", worker : "auto-publish-v2"}, "failure post email queued after 3 attempts")
      } catch (err : any) {
        logger.error({jobId : job.id, postId : failedPostId, userId : user.id, module : "automation", worker : "auto-publish-v2", err : err.message}, "failed to queued failure post email")
      }
         
    });
  }
});
