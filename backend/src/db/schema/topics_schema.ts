import { pgTable,uuid,varchar,  timestamp, integer } from "drizzle-orm/pg-core";
import users from "./user_schema.js";


export const topics = pgTable("topics",{
    id : uuid().primaryKey().defaultRandom().notNull(),

    topic_name : varchar("topic_name").notNull(),

    series_name : varchar("series_name").notNull(),
    
    user_id: uuid("user_id").references(()=> users.id).notNull(),

    expiry_till : timestamp("expiry_till").notNull(),
    post_count : integer("post_count").default(0),
    
    created_at : timestamp("created_at", {withTimezone : true}).defaultNow(),

    updated_at : timestamp("updated_at", {withTimezone : true}).$onUpdate(()=> new Date()),
})