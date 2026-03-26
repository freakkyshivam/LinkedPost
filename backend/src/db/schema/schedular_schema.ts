import {uuid, text, varchar,pgTable, timestamp, boolean} from 'drizzle-orm/pg-core'
import users from './user_schema.js'
import { topics } from './topics_schema.js'

export const schedular = pgTable('schedular',{

    id : uuid("id").primaryKey().defaultRandom().notNull(),

    user_id : uuid("user_id").references(()=>users.id).notNull(),
    topic_id : uuid("topic_id").references(()=> topics.id).notNull(),

    cron_time : timestamp("cron_time",{withTimezone:true}).notNull(),

    is_active : boolean("is_active").notNull().default(true),

    last_run_time : timestamp("last_run_time", {withTimezone: true}).notNull(),
    next_run_time : timestamp("next_run_time", {withTimezone : true}).notNull(),

    created_at : timestamp("created_at", {withTimezone : true}).defaultNow(),
    updated_at : timestamp("updated_at", {withTimezone : true}). $onUpdate(()=> new Date()),
})