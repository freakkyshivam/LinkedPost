import { Worker, type Job } from "bullmq";
import redis from "../../../config/redis.js";
import { generateContent } from '../service/ai/content-generation.service.js'
import db from '../../../db/db.js'
import { posts,topics } from '../../../db/index.js'
import { publishToLinkedIn } from '../service/linkedin/publish.service.js'
import { eq, sql } from "drizzle-orm";
export interface PostJobData {
  userId: string
  topicId: string
  topicName: string
  aiProvider: string
  encryptedAiKey: string
  seriesName : string,
  dayNumber : number
}

const worker = new Worker('post-generation', async (job : Job<PostJobData>)=>{
    const { userId, topicId, topicName, aiProvider, encryptedAiKey, seriesName, dayNumber } = job.data

  console.log(`🔄 Generating post for topic: ${topicName}`)

  try {
  // 1. generate content
  const content = await generateContent(topicName,seriesName,dayNumber, aiProvider, encryptedAiKey, userId)

  // 2. save to DB as pending
  await db.insert(posts).values({
    user_id:  userId,
    topic_id: topicId,
    content,
    status:   'completed',
    updated_at : new Date()
  })

  console.log(`✅ Post generated for topic: ${topicName}`)    

  await publishToLinkedIn({userId, content})

   await db.update(topics)
    .set({ post_count: sql`${topics.post_count} + 1` , })
    .where(eq(topics.id, topicId))

    

  console.log(`✅ Post published and saved for topic: ${topicName}`)
  } catch (error : any) {
     if (error?.code === 429 || error?.status === 'RESOURCE_EXHAUSTED') {
      console.warn(`⚠️ Rate limited — will retry later`)
      throw new Error('RATE_LIMITED')
    }

    throw error
  }


},{connection : redis,
   settings: {
    backoffStrategy: (attemptsMade: number) => {
      if (attemptsMade === 1) return 30 * 60 * 1000        
      if (attemptsMade === 2) return 24 * 60 * 60 * 1000   
      return 0
    }
  }
});

worker.on('completed', (job) => console.log(`✅ Job ${job.id} completed`))
worker.on('failed', (job, err) => console.error(`🔴 Job ${job?.id} failed:`, err.message))

export default worker