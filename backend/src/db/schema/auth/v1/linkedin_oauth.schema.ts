import {
  uuid,
  varchar,
  pgTable,
  timestamp,
} from "drizzle-orm/pg-core";
import users from "./user.schema.js";

export const linkedin_oauth_token = pgTable("linkedin_oauth_token", {
  id: uuid().primaryKey().defaultRandom().notNull(),
  user_id: uuid()
  .references(() => users.id)
  .notNull()
  .unique(),
  google_id: varchar("google_id", { length: 90 }),

  created_at: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true }).$onUpdate(
    () => new Date(),
  ),
});

export default linkedin_oauth_token;
