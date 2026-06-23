import {pgTable, uuid, varchar, boolean, timestamp, integer, pgEnum} from 'drizzle-orm/pg-core'
import users from './user_schema.js'

export const postLengthEnum = pgEnum('post_length_enum',[
    'short',
    'medium',
    'long'
])

export const languageEnum = pgEnum('language_enum',[
    'English',
    'Hinglish'
])

export const toneEnum = pgEnum('tone_enum',[
    'Professional', 
    'Casual', 
    'Technical', 
    'Storytelling', 
    'Motivational',
    'Other'
])

export const writing_style = pgTable('writing_style',{
    id : uuid().primaryKey().defaultRandom(),

    user_id : uuid().references(()=>users.id),

    post_length : postLengthEnum('post_length').default('medium'),
    post_language : languageEnum('post_language').default('English'),

    hashtag_enabled : boolean('hashtag_enabled').default(true),
    emoji_enabled : boolean("emoji_enabled").default(false),

     tone : toneEnum('tone').default('Professional').notNull(),


    created_at : timestamp("created_at", {withTimezone : true}).defaultNow(),
  updated_at : timestamp('updated_at',{withTimezone : true}).$onUpdate(()=> new Date())
})