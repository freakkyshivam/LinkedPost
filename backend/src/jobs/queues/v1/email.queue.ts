import { Queue } from 'bullmq'
import redis from '../../../config/redis.js'
import { type EmailJobData } from '../../workers/v1/email.worker.js'
import logger from '../../../shared/logger/logger.js'

export const emailQueue = new Queue<EmailJobData>('email-send', {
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

emailQueue.on('error', (err) => logger.error({ module: 'notification', queue: 'email-send', err: err.message, stack: err.stack }, 'email queue error'))
logger.info({ module: 'notification', queue: 'email-send' }, 'email queue ready')