import { pgTable, jsonb, timestamp, integer, uuid ,text} from "drizzle-orm/pg-core";
import users from "./user_schema.js";

export const userInsights = pgTable("user_insights", {
  id: uuid().primaryKey().defaultRandom(),
  user_id: uuid()
    .references(() => users.id)
    .notNull().unique(),

  post_summary: text("post_summary"),

preferred_tone: text("preferred_tone"),


topics_covered: jsonb("topics_covered").$type<string[]>(),

engagement_pattern: jsonb("engagement_pattern").$type<{
  best_post_length: string;
  avg_engagement_rate: number;
  best_post_structure: string;
  best_post_time: string;
}>(),

writing_patterns: jsonb("writing_patterns").$type<{
  average_sentence_length: number;
  average_paragraphs: number;
  starts_with_question: boolean;
  ends_with_cta: boolean;
  frequently_used_words: string[];
  common_hooks: string[];
}>(),

  created_at: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true }).$onUpdate(
    () => new Date(),
  ),
});
