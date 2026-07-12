import { Worker, type Job } from "bullmq";
import redis from "../../../../../config/redis.js";
import db from "../../../../../db/db.js";
import {
  draft_tokens,
  posts_v2,
  user_preferences,
  users,
} from "../../../../../db/index.js";
import { and, eq } from "drizzle-orm";
import { generatePostContent } from "../../../../post/service/post.service.js";
import {
  generateDraftToken,
  hashDraftToken,
} from "../../../../post/service/token.service.js";
import { env } from "../../../../../config/env.js";
import { emailQueueV2 } from "../../../../notifications/queue/v2/queue.js";


const worker = new Worker(
  "draft-generation-v2",
  async (job: Job) => {
    const { user_id } = job.data;

    const data = await generatePostContent(user_id);

    const [savedPost] = await db
      .insert(posts_v2)
      .values({
        user_id,
        status : "draft",
        generated_content: data.content,
      })
      .returning();

    if (!savedPost) {
      throw new Error("INVALID_SAVED_POST_DATA");
    }

    console.log(`Draft post generated for post id ${savedPost.id} and user id ${user_id}`);
    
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
      .where(eq(users.id, user_id)).limit(1);

    const reviewUrl = `${env.CLIENT_URL}/review/${token}`;
 
    

      user && emailQueueV2.add("review_draft",{
      type : "review_draft",
      to : user.email,
      name : user.name,
      reviewUrl ,
      contentPreview : savedPost.generated_content,
      generatedAt : new Date().toLocaleDateString()
    })
   
  },
  {
    connection: redis,
  },
);

worker.on("completed", (job) => {
  console.log(`Draft generation job ${job.id} completed`);
});

worker.on("failed", async (job, err) => {
  console.error(`
        Draft generation job ${job?.id} failed,
        attempt : ${job?.attemptsMade},
        error : ${err.message}
        `);

});
