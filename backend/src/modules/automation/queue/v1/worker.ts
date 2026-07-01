import { Worker, type Job } from "bullmq";
import redis from "../../../../config/redis.js";
import { generateContent } from "../../service/ai/service/v1/content-generation.service.js";
import db from "../../../../db/db.js";
import { posts, topics, users } from "../../../../db/index.js";
import { publishToLinkedIn } from "../../service/linkedin/publish.service.js";
import { eq, sql } from "drizzle-orm";
import { emailQueue } from "../../../notifications/queue/v1/queue.js";

export interface PostJobData {
  userId: string;
  topicId: string;
  topicName: string;
  aiProvider: string;
  encryptedAiKey: string;
  dayNumber: number;
}

let contentPreview = ""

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

    console.log(`🔄 [Job ${job.id}] Generating post for topic: ${topicName}`);

    //   Generate content
    const content = await generateContent(
      topicName,
      dayNumber,
      aiProvider,
      encryptedAiKey,
      userId,
    );
    console.log(`📝 [Job ${job.id}] Content generated`);
    contentPreview = content;
    //   Save as pending FIRST
    //  content is saved before publish attempt
    // if publish fails → user can manually publish from dashboard
    const [savedPost] = await db
      .insert(posts)
      .values({
        user_id: userId,
        topic_id: topicId,
        content,
        status: "pending", // ✅ pending until published
        updated_at: new Date(),
      })
      .returning();

    console.log(
      `💾 [Job ${job.id}] Post saved as pending (id: ${savedPost?.id})`,
    );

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

    console.log(
      `✅ [Job ${job.id}] Published successfully for topic: ${topicName}`,
    );
  const [user] = await db.select().from(users).where(eq(users.id, job.data.userId)).limit(1);

      if(!user){
        return ;
      }
      
      const postUrl = `https://www.linkedin.com/feed/update/${data.id}`
    await emailQueue.add('post_success',{
      type : 'post_success',
      to : user.email,
      name : user.name,
      topicName : topicName,
      contentPreview : content,
      publishedAt : new Date().toLocaleDateString(),
      postUrl : postUrl,
    })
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

worker.on("completed", (job) => console.log(`✅ Job ${job.id} completed`));

worker.on("failed", async (job, err) => {
  console.error(
    `🔴 Job ${job?.id} failed (attempt ${job?.attemptsMade}): ${err.message}`,
  );

  if (job && job.attemptsMade >= (job.opts.attempts ?? 3)) {
    await db
      .update(posts)
      .set({ status: "failed" })
      .where(eq(posts.user_id, job.data.userId));
      
      const [user] = await db.select().from(users).where(eq(users.id, job.data.userId)).limit(1);

      if(!user){
        return ;
      }

    await emailQueue.add("post_failed", {
      type: "post_failed",
      to: user.email,
      name: user.name,
      topicName: job.data.topicName,
      contentPreview: contentPreview,
      attemptedAt: new Date().toLocaleDateString(),
    });
    console.log(
      `💾 [Job ${job.id}] Marked post as failed — user can retry manually`,
    );
  }
});

export default worker;
