import { Worker, type Job } from "bullmq";
import redis from "../../../../config/redis.js";
import db from "../../../../db/db.js";
import { posts_v2, users } from "../../../../db/index.js";
import { eq } from "drizzle-orm";
import { emailQueue } from "../../../notifications/queue/v1/queue.js";

const worker = new Worker('draft-generation-v2', async(job : Job)=>{

    const {user_id} = job.data;


}, {
    connection : redis
})

worker.on('completed', (job)=> {
    console.log(`Draft generation job ${job.id} completed`);
})

worker.on('failed', async(job, err)=>{

    console.error(`
        Draft generation job ${job?.id} failed,
        attempt : ${job?.attemptsMade},
        error : ${err.message}
        `);

        if(job && job.attemptsMade >= 3){
            await db.update(posts_v2).set({
                status : 'failed',
                updated_at : new Date(),
            }).where(eq(posts_v2.user_id, job.data.user_id))
        }

        
})

