import { uuid, varchar, pgTable, timestamp, text, boolean } from 'drizzle-orm/pg-core'
import users from './user_schema.js'

export const backupCodesTable = pgTable('backup_codes',{
    id : uuid("id").primaryKey().defaultRandom().notNull(),
    user_id : uuid("user_id").references(()=>users.id).notNull(),
    codes : text("codes").notNull(),
    used : boolean("used").default(false),
    created_at: timestamp('created_at', { withTimezone: true }).defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true }).$onUpdate(() => new Date()),
})