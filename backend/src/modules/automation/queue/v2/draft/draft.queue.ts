import {Queue} from 'bullmq'
import redis from '../../../../../config/redis.js'
import logger from '../../../../../shared/pino/logger.js'

export const draftGenerationQueue = new Queue('draft-generation-v2',{
    connection : redis,
    defaultJobOptions : {
        attempts : 3,
        removeOnComplete : true,
        removeOnFail : false,
        backoff : {
            type : 'exponential'
        }
    },
    streams : {
        events : {
            maxLen : 100
        }
    }
})

draftGenerationQueue.on('error', (err)=>logger.error({ module: "automation", queue: "draft-generation-v2", err: err.message, stack: err.stack }, "draft generation queue error"));
logger.info({ module: "automation", queue: "draft-generation-v2" }, "draft generation queue ready");
