import { pgTable, uuid, timestamp, varchar, boolean } from 'drizzle-orm/pg-core'

import { posts_v2 } from './posts_v2.schema.js'

export const draft_tokens = pgTable('draft_tokens',{
    id : uuid().primaryKey().defaultRandom(),

    post_id : uuid('post_id').references(()=> posts_v2.id).notNull(),

    token_hash : varchar("token_hash",{length:255}).notNull(),

    used : boolean("used").default(false).notNull(),
    used_at : timestamp("used_at",{withTimezone:true}),

    expires_at : timestamp("expires_at",{withTimezone:true}).notNull(),

    created_at : timestamp("created_at", {withTimezone : true}).defaultNow(),
    updated_at : timestamp('updated_at',{withTimezone : true}).$onUpdate(()=> new Date())
})
