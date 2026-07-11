import { uuid, varchar, pgTable, timestamp } from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
  id: uuid().primaryKey().defaultRandom().notNull(),

  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 75 }).notNull().unique(),

  // hashPassword  → moved to user_password table
  // twoFactorEnabled, twoFactorSecret → moved to two_fa_schema table
  // google_id → moved to google_oauth_token table
  // linkedin_id → moved to linkedin_oauth_token table

  avatar: varchar("avatar"),

  created_at: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true }).$onUpdate(() => new Date()),
})

export default users;

