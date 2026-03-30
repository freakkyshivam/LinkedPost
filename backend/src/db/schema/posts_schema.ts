import { pgTable,uuid,pgEnum,  timestamp, text } from "drizzle-orm/pg-core";

import { topics } from "./topics_schema.js";

export const statusEnum = pgEnum("status_enum",[
    "pending",
    "completed",
    "failed"
])

export const posts = pgTable("posts", {
    id : uuid().primaryKey().defaultRandom().notNull(),

    topic_id : uuid("topic_id").references(()=> topics.id).notNull(),

    content : text("post_content").notNull(),

    posted_at : timestamp("posted_at", {withTimezone : true}).notNull(),

    schedule_time : timestamp("schedult_time", {withTimezone :true}).notNull(),

    status : statusEnum("post_status").notNull().default("pending"),

    created_at : timestamp("created_at", {withTimezone : true}).defaultNow(),

    updated_at : timestamp("updated_at", {withTimezone : true}).$onUpdate(()=> new Date()),
})