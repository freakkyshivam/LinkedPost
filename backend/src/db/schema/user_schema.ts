import {uuid, text, varchar,pgTable, timestamp} from 'drizzle-orm/pg-core'
 

export const users = pgTable('users',{
    id : uuid().primaryKey().defaultRandom().notNull(),
    
    name : varchar("name", {length:255}).notNull(),
    email : varchar("email",{length : 75}).notNull().unique(),

    scalekit_key : varchar("scalekit_key", {length: 90}).notNull(),
    scalekit_org_id : varchar("scalekit_org_id").notNull(),
    
    created_at : timestamp("created_at", {withTimezone : true}).defaultNow(),

    updated_at : timestamp("updated_at", {withTimezone : true}). $onUpdate(()=> new Date()),

})

export default users;