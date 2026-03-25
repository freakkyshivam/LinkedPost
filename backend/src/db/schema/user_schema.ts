import {uuid, text, varchar,pgTable, timestamp} from 'drizzle-orm/pg-core'
 

export const users = pgTable('users',{
    uuid : uuid().primaryKey().defaultRandom(),
    
    name : varchar("name", {length:255}).notNull(),
    email : varchar("email",{length : 75}).notNull().unique(),

    scalekit_key : varchar("scalekit_user_id", {length: 90}).notNull(),

    created_at : timestamp("created_at", {withTimezone : true}).defaultNow(),

    updated_at : timestamp("updated_at", {withTimezone : true}). $onUpdate(()=> new Date()),

})

export default users;