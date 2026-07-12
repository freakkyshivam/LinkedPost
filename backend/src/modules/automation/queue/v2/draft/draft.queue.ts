import {Queue} from 'bullmq'
import redis from '../../../../../config/redis.js'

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

draftGenerationQueue.on('error', (err)=>console.log("❌Draft generation queue error"));
console.log(" ✅Draft generation queue ready");
