 
import {Redis} from 'ioredis'
import { env } from './env.js'
import logger from '../shared/logger/logger.js'

const redis = new Redis(env.REDIS_URL,{
    maxRetriesPerRequest : null
})

redis.on('connect', () => logger.info({ module: 'core', component: 'redis' }, 'redis connected'))
redis.on('error', (err : any) => logger.error({ module: 'core', component: 'redis', err: err?.message, stack: err?.stack }, 'redis error'))

export default redis
