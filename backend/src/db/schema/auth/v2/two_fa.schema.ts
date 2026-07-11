import { uuid, pgTable, timestamp, text, boolean } from 'drizzle-orm/pg-core'
import users from '../v1/user.schema.js';

export const two_fa_schema = pgTable('two_fa_schema', {
  id: uuid().primaryKey().defaultRandom().notNull(),
  user_id: uuid()
  .references(() => users.id)
  .notNull()
  .unique(),
  twoFactorEnabled : boolean("two_factor_enabled").default(false),
  twoFactorSecret: text("two_factor_secret"),

  created_at: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true }).$onUpdate(() => new Date()),
})

export default two_fa_schema;
