import { Queue } from 'bullmq'
import redis from '../../../../config/redis.js'
 

export const emailQueueV2 = new Queue('email-queue-v2', {
  connection: redis,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',   
      delay: 5000,           
    },
    removeOnComplete: true,
    removeOnFail: false,
  },
  streams: {
        events: {
            maxLen: 100,
        }
    }
})

emailQueueV2.on('error', (err) => console.error('🔴 Email queue error:', err))
console.log('✅ Email queue ready')