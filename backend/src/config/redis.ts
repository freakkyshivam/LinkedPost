 
import {Redis} from 'ioredis'
import { env } from './env.js'

const redis = new Redis(env.REDIS_URL,{
    maxRetriesPerRequest : null
})

redis.on('connect', () => console.log('✅ Redis connected'))
redis.on('error', (err : any) => console.error('🔴 Redis error:', err))

export default redis
