import {
  pgTable,
  uuid,
  boolean,
  timestamp,
  integer,
} from "drizzle-orm/pg-core";
import users from "../../auth/v1/user.schema.js";

export const user_preferences = pgTable("user_preferences", {
  id: uuid().primaryKey().defaultRandom(),

  user_id: uuid().references(() => users.id),

  auto_publish_enabled: boolean("auto_publish_enabled").default(false),
  review_windows_hours: integer("review_window_hours").default(24),

  email_notification_enabled: boolean("email_notification_enabled").default(
    true,
  ),

  created_at: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true }).$onUpdate(
    () => new Date(),
  ),
});
