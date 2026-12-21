import { pgTable, uuid, varchar, timestamp, pgEnum, unique } from "drizzle-orm/pg-core";
import users from "../../auth/v1/user.schema.js";

export const aiKeysTypeEnum = pgEnum("ai_keys_type_enum", [
  "gemini",
  "openai",
  "claude",
  "groq"
]);

export const keys = pgTable("keys", {
  id: uuid().primaryKey().defaultRandom().notNull(),

  user_id: uuid()
    .references(() => users.id)
    .notNull(),

  ai_key_provider: aiKeysTypeEnum("ai_key_type").notNull().default("openai"),

  model_name: varchar("model_name", { length: 255 }),
  ai_api_key: varchar("ai_api_key").notNull(),
  ai_api_key_masked: varchar("ai_api_key_masked", { length: 20 }),

  created_at: timestamp("created_at", { withTimezone: true }).defaultNow(),

  updated_at: timestamp("updated_at", { withTimezone: true }).$onUpdate(
    () => new Date(),
  ),
},(table) => ([
  unique().on(table.user_id)
]))
