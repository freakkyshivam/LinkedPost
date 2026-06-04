import { uuid, varchar, pgTable, timestamp, text, boolean } from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
  id: uuid().primaryKey().defaultRandom().notNull(),

  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 75 }).notNull().unique(),

  hashPassword : text("password"),
  twoFactorEnabled : boolean("two_factor_enabled").default(false),
  twoFactorSecret: text("two_factor_secret"),

  google_id: varchar("google_id", { length: 90 }),
  linkedin_id: varchar("linkedin_id", { length: 90 }),

  avatar: varchar("avatar"),

  created_at: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true }).$onUpdate(() => new Date()),
})

export default users;