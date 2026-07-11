import { pgTable, uuid, text, timestamp } from "drizzle-orm/pg-core";
import users from "../../auth/v1/user.schema.js";

export const linkedinTokens = pgTable("linkedin_tokens", {
  id: uuid().primaryKey().defaultRandom().notNull(),
  user_id: uuid("user_id")
    .references(() => users.id)
    .notNull()
    .unique(), // one per user
  access_token: text("access_token").notNull(), // encrypted
  expires_at: timestamp("expires_at", { withTimezone: true }).notNull(),
  created_at: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true }).$onUpdate(
    () => new Date(),
  ),
});
