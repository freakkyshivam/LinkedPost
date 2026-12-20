import { Queue } from 'bullmq'
import redis from '../../../config/redis.js'
import type { EmailJobData } from '../../workers/v2/email.worker.js'
import logger from '../../../shared/logger/logger.js'

export const emailQueueV2 = new Queue<EmailJobData>('email-queue-v2', {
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

emailQueueV2.on('error', (err) => logger.error({ module: 'notification', queue: 'email-queue-v2', err: err.message, stack: err.stack }, 'email queue v2 error'))
logger.info({ module: 'notification', queue: 'email-queue-v2' }, 'email queue v2 ready')