import { pgTable, jsonb, timestamp, integer, uuid } from "drizzle-orm/pg-core";
import users from "./user_schema.js";

export const userInsights = pgTable("user_insights", {
  id: uuid().primaryKey().defaultRandom(),
  user_id: uuid()
    .references(() => users.id)
    .notNull().unique(),

  post_summary: jsonb("post_summary"),
  preferred_tone: jsonb("preferred_tone"),
  avg_edit_distance: integer("avg_edit_distance"),
  topics_covered: jsonb("topics_covered"),
  engagement_pattern: jsonb("engagement_pattern"),
  writing_patterns: jsonb("writing_patterns"),

  created_at: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true }).$onUpdate(
    () => new Date(),
  ),
});
