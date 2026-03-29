import { pgTable,uuid,varchar,  timestamp, pgEnum, } from "drizzle-orm/pg-core";
import users from "./user_schema.js";

export const aiKeysTypeEnum = pgEnum("ai_keys_type_enum",[
    "gemini",
    "openai",
    "claude"
])

export const keys = pgTable("keys",{
    id : uuid().primaryKey().defaultRandom().notNull(),

    user_id : uuid().references(()=>users.id).notNull(),

    linkedin_api_key : varchar("linkedin_api_key").notNull(),
    linkedin_api_key_masked : varchar('linkedin_api_key_masked', { length: 20 }),

    ai_key_type : aiKeysTypeEnum("ai_key_type").notNull().default("openai"),

    ai_api_key : varchar("ai_api_key").notNull(),
    ai_api_key_masked : varchar('ai_api_key_masked', { length: 20 }),

    expiry_till : timestamp("expiry_till", {withTimezone: true}).notNull(),


    created_at : timestamp("created_at", {withTimezone : true}).defaultNow(),

    updated_at : timestamp("updated_at", {withTimezone : true}).$onUpdate(()=> new Date()),
})