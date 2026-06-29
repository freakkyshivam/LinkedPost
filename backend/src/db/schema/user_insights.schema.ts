import { pgTable, jsonb, timestamp, integer, uuid ,text} from "drizzle-orm/pg-core";
import users from "./user_schema.js";

export const userInsights = pgTable("user_insights", {
  id: uuid().primaryKey().defaultRandom(),
  user_id: uuid().references(() => users.id).notNull().unique(),

  post_summary: text("post_summary"),
  preferred_tone: text("preferred_tone"),
  topics_covered: text("topics_covered"),      
  writing_patterns: text("writing_patterns"),   
  engagement_pattern: text("engagement_pattern"),  

  created_at: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true }).$onUpdate(() => new Date()),
});
