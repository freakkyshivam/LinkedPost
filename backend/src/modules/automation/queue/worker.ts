import { Worker, type Job } from "bullmq";
import redis from "../../../config/redis.js";

export interface PostJobData {
  userId: string
  topicId: string
  topicName: string
  aiProvider: string
  encryptedAiKey: string
  encryptedLinkedinKey: string
}

const worker = new Worker('post-generation', async (job : Job<PostJobData>)=>{
    console.log(`🔄 Processing job ${job.id} for topic: ${job.data.topicName}`)

   // steps will go here:
  // 1. decrypt keys
  // 2. generate content
  // 3. publish to LinkedIn
  // 4. save post to DB


},{connection : redis});

worker.on('completed', (job) => console.log(`✅ Job ${job.id} completed`))
worker.on('failed', (job, err) => console.error(`🔴 Job ${job?.id} failed:`, err.message))

export default worker