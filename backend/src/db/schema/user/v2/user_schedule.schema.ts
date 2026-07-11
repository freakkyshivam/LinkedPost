import { pgTable, uuid, varchar, integer, timestamp, boolean, pgEnum } from 'drizzle-orm/pg-core'
import users from '../../auth/v1/user.schema.js'

export const frequencyEnum = pgEnum('frequency_enum', [
    'daily',
    'every_2_days',
    'weekly'
])

export const user_schedule = pgTable('user_schedule', {
  id: uuid().primaryKey().defaultRandom(),
  user_id: uuid('user_id').references(() => users.id).notNull().unique(),

  frequency: frequencyEnum("frequency_enum").default('daily'),
  hour: integer('hour').default(18),
  minute: integer('minute').default(0),
  timezone: varchar('timezone', { length: 50 }).default('Asia/Kolkata'),
  is_active: boolean('is_active').default(false),

  last_run_at: timestamp('last_run_at', { withTimezone: true }),
  next_run_at: timestamp('next_run_at', { withTimezone: true }),

  created_at: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updated_at: timestamp('updated_at', { withTimezone: true }).$onUpdate(() => new Date()),
})
