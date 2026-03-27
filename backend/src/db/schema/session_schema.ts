import {pgTable, varchar, uuid, text, timestamp} from 'drizzle-orm/pg-core'
import users from './user_schema.js'

export const sessions = pgTable('sessions', {
    id : uuid().primaryKey().defaultRandom().notNull(),

    refresh_token : text("refresh_token").notNull(),

    user_id : uuid("user_id").references(()=> users.id).notNull(),
    ip: varchar("ip", { length: 45 }),
    user_agent : text(),

      expires_at: timestamp("expires_at", { withTimezone: true }).notNull(),

    created_at : timestamp("created_at", {withTimezone : true}).defaultNow(),
    updated_at : timestamp("updated_at", {withTimezone : true}). $onUpdate(()=> new Date()),
})