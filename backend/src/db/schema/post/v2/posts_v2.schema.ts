import { pgTable, uuid, pgEnum, timestamp, text, varchar } from "drizzle-orm/pg-core";

import users from "../../auth/v1/user.schema.js";

export const postStatusEnum = pgEnum("post_status_enum", [
  "draft",
  "scheduled",
  "published",
  "failed",
  "archived",
  "deleted"
]);

export const posts_v2 = pgTable("posts_v2", {
  id: uuid().primaryKey().defaultRandom().notNull(),

  user_id: uuid("user_id")
    .references(() => users.id)
    .notNull(),

  generated_content: text("generated_content").notNull(), // ai generated content
  edited_content: text("edited_content"),
  published_content: text("published_content"),

  images: text("images").array(), // array of image URLs

  status: postStatusEnum("post_status").notNull().default("draft"),
  schedule_at: timestamp("schedule_at", { withTimezone: true }), // null until scheduled
  published_at: timestamp("published_at", { withTimezone: true }), // null until published

  linkedin_post_urn : varchar("linkedin_post_urn"),

  deleted_at: timestamp("deleted_at", { withTimezone: true }), // null = not deleted

  created_at: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true }).$onUpdate(
    () => new Date(),
  ),
});
