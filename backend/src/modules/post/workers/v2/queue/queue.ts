import {Queue} from 'bullmq';
import redis from '../../../../../config/redis.js'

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

autoPublishQueue.on('error', (err)=> console.log("❌ Auto publish queue error"));

console.log("✅ Auto publish queue is enabled");
