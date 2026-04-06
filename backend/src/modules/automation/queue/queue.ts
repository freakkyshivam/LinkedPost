import {Queue} from 'bullmq';
import redis from '../../../config/redis.js';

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
    
})

postQueue.on('error', (err) => console.error('🔴 Queue error:', err))

console.log('✅ Post queue ready')