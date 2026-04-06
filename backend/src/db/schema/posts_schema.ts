import { pgTable, uuid, pgEnum, timestamp, text } from "drizzle-orm/pg-core";

import { topics } from "./topics_schema.js";
import users from "./user_schema.js";

export const statusEnum = pgEnum("status_enum", [
  "pending",
  "completed",
  "failed",
]);

export const posts = pgTable("posts", {
  id: uuid().primaryKey().defaultRandom().notNull(),

  user_id: uuid("user_id")
    .references(() => users.id)
    .notNull(),

  topic_id: uuid("topic_id")
    .references(() => topics.id)
    .notNull(),

  content: text("post_content").notNull(),
 
  image_prompt: text("image_prompt"),
  image_url: text("image_url"),

  status: statusEnum("post_status").notNull().default("pending"),
  posted_at: timestamp("posted_at", { withTimezone: true }), // null until published
  schedule_time: timestamp("schedule_time", { withTimezone: true }), // null until scheduled

  created_at: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true }).$onUpdate(
    () => new Date(),
  ),
});
