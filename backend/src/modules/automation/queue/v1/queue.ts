import {Queue} from 'bullmq';
import redis from '../../../../config/redis.js';
import logger from '../../../../shared/pino/logger.js';

export const postQueue = new Queue('post-generation',{
    connection : redis,
    defaultJobOptions : {
        attempts : 3,
        backoff : {
             type: 'custom',
        },
        removeOnComplete : true,
        removeOnFail : false,
    },
    streams: {
        events: {
            maxLen: 100,
        }
    }
    
})

postQueue.on('error', (err) => logger.error({ module: "automation", queue: "post-generation", err: err.message, stack: err.stack }, "post queue error"))

logger.info({ module: "automation", queue: "post-generation" }, "post queue ready")