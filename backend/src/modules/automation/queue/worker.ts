import { Worker, type Job } from "bullmq";
import redis from "../../../config/redis.js";
import { generateContent } from '../service/ai/content-generation.service.js'
import db from '../../../db/db.js'
import { posts } from '../../../db/index.js'

export interface PostJobData {
  userId: string
  topicId: string
  topicName: string
  aiProvider: string
  encryptedAiKey: string
  encryptedLinkedinKey: string
  seriesName : string,
  dayNumber : number
}

const worker = new Worker('post-generation', async (job : Job<PostJobData>)=>{
    const { userId, topicId, topicName, aiProvider, encryptedAiKey, seriesName, dayNumber } = job.data

  console.log(`🔄 Generating post for topic: ${topicName}`)

  // 1. generate content
  const content = await generateContent(topicName,seriesName,dayNumber, aiProvider, encryptedAiKey, userId)

  // 2. save to DB as pending
  await db.insert(posts).values({
    user_id:  userId,
    topic_id: topicId,
    content,
    status:   'pending',
  })

  console.log(`✅ Post generated for topic: ${topicName}`)


},{connection : redis});

worker.on('completed', (job) => console.log(`✅ Job ${job.id} completed`))
worker.on('failed', (job, err) => console.error(`🔴 Job ${job?.id} failed:`, err.message))

export default worker