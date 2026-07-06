import { Worker, type Job } from "bullmq";
import redis from "../../../../../config/redis.js";
import db from "../../../../../db/db.js";
import { posts_v2 } from "../../../../../db/index.js";
import { and, eq } from "drizzle-orm";
import { publishToLinkedIn } from "../../../../automation/service/linkedin/publish.service.js";

let postId:string;

const worker = new Worker('auto-publish-v2', async(job : Job)=>{

    const {post_id} = job.data;

    postId = post_id

    const [postData] = await db.select().from(posts_v2).where(and(
      eq(posts_v2.id, post_id),
      eq(posts_v2.status, "draft")
    ))

    if(!postData){
      throw new Error("INVALID_POSTDATA");
    }

    const content = postData.edited_content ?? postData.generated_content;

    const data =  await publishToLinkedIn(postData.user_id, content);

    await db.update(posts_v2).set({
      linkedin_post_urn : data.id,
      published_content : content,
      status : "published",
      published_at : new Date(),
    }).where(and(
      eq(posts_v2.id, post_id),
      eq(posts_v2.user_id, postData.user_id)
    ))

    // send post published success full email

})

worker.on("completed", (job) => {
  console.log(`Auto publish job ${job.id} completed`);
});


worker.on("failed", async (job, err) => {
  console.error(`
        Draft generation job ${job?.id} failed,
        attempt : ${job?.attemptsMade},
        error : ${err.message}
        `);

  if (job && job.attemptsMade >= 3) {
    await db
      .update(posts_v2)
      .set({
        status: "failed",
        updated_at: new Date(),
      })
      .where(and(
        eq(posts_v2.user_id, job.data.user_id),
        eq(posts_v2.id, postId)
      )
        );
  }
});
