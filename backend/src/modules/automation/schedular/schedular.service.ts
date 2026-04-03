import cron from 'node-cron'
import db from '../../../db/db.js'
import { scheduler, keys, topics } from '../../../db/index.js'
import { eq, lte, and } from 'drizzle-orm'
import { postQueue } from '../queue/queue.js'




