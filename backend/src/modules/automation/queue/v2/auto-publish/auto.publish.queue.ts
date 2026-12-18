import {Queue} from 'bullmq';
import redis from '../../../../../config/redis.js'
import logger from '../../../../../shared/pino/logger.js'

export const autoPublishQueue = new Queue('auto-publish-v2',{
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
            maxLen : 200
        }
    }
})

autoPublishQueue.on('error', (err)=> logger.error({ module: "automation", queue: "auto-publish-v2", err: err.message, stack: err.stack }, "auto publish queue error"));

logger.info({ module: "automation", queue: "auto-publish-v2" }, "auto publish queue enabled");
