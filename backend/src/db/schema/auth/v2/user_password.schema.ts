import { uuid, pgTable, timestamp, text } from "drizzle-orm/pg-core";
import users from "../v1/user.schema.js";

export const user_password = pgTable("user_password", {
  id: uuid().primaryKey().defaultRandom().notNull(),
user_id: uuid()
  .references(() => users.id)
  .notNull()
  .unique(),
  hashPassword: text("password").notNull(),
  created_at: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true }).$onUpdate(
    () => new Date(),
  ),
});

export default user_password;
