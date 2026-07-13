import { Worker, type Job } from "bullmq";
import redis from "../../../../../config/redis.js";
import db from "../../../../../db/db.js";
import { posts_v2, userInsights, users } from "../../../../../db/index.js";
import { and, eq } from "drizzle-orm";
import { publishToLinkedIn } from "../../../service/linkedin/publish.service.js";
import { emailQueueV2 } from "../../../../notifications/queue/v2/queue.js";
import { saveUserInsights } from "../../../service/insights/insights.service.js";
import { insightsQueue } from "../user-insights/user_insights.queue.js";

let postId: string;

const worker = new Worker(
  "auto-publish-v2",
  async (job: Job) => {
    const { post_id } = job.data;

    postId = post_id;

    const [postData] = await db
      .select()
      .from(posts_v2)
      .where(and(eq(posts_v2.id, post_id), eq(posts_v2.status, "draft")));

    if (!postData) {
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

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, postData.user_id))
      .limit(1);

    if (!user) throw new Error("USER_NOT_FOUND");

      insightsQueue.add("user_insights",{
        user_id : user.id,
        generated_content : postData.generated_content,
        edited_content  : postData?.edited_content!,
        published_content : content
      })

    emailQueueV2.add("post_success_v2", {
      type: "post_success_v2",
      name: user.name,
      to: user.email,
      contentPreview: content,
      publishedAt: new Date().toLocaleString(),
      postUrl: `https://www.linkedin.com/feed/update/${data.id}/`,
    });
  },
  { connection: redis },
);

worker.on("completed", (job) => {
  console.log(`Auto publish job ${job.id} completed`);
});

worker.on("failed", async (job, err) => {
  console.error(`
        Auto publish job ${job?.id} failed,
        attempt : ${job?.attemptsMade},
        error : ${err.message}
        `);

  if (job && job.attemptsMade >= 3) {
    await db.transaction(async (tx) => {
      const [postData] = await tx
        .update(posts_v2)
        .set({
          status: "failed",
          updated_at: new Date(),
        })
        .where(
          and(eq(posts_v2.user_id, job.data.user_id), eq(posts_v2.id, postId)),
        )
        .returning();

      if (postData) {
        const [user] = await tx
          .select()
          .from(users)
          .where(eq(users.id, postData.user_id));

        if (user) {
          emailQueueV2.add("post_failed_v2", {
            type: "post_failed_v2",
            name: user.name,
            to: user.email,
            contentPreview: postData.published_content!,
            attemptedAt: new Date().toLocaleString(),
          });
        }
      }
    });
  }
});
