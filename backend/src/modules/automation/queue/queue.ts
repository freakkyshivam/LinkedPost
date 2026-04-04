import {Queue} from 'bullmq';
import redis from '../../../config/redis.js';

export const postQueue = new Queue('post-generation',{
    connection : redis,
    defaultJobOptions : {
        attempts : 3,
        backoff : {
            type : 'exponential',
            delay : 60 * 1000,
        },
        removeOnComplete : true,
        removeOnFail : false,
    },
    
})

postQueue.on('error', (err) => console.error('🔴 Queue error:', err))

console.log('✅ Post queue ready')