import {pgTable,uuid,integer, timestamp} from 'drizzle-orm/pg-core'
import users from './user_schema.js'

export const userQuota = pgTable('user_quota', {
  id: uuid().primaryKey().defaultRandom(),
  user_id: uuid('user_id').references(() => users.id).unique(),
  
  posts_limit: integer('posts_limit').default(15),
  posts_used: integer('posts_used').default(0),
  
  topics_limit: integer('topics_limit').default(5),
  topics_used: integer('topics_used').default(0),
  
  scheduled_posts_limit: integer('scheduled_posts_limit').default(5),
  scheduled_posts_used: integer('scheduled_posts_used').default(0),
  
  reset_date: timestamp('reset_date', { withTimezone: true }),
  created_at: timestamp('created_at', { withTimezone: true }).defaultNow(),
})