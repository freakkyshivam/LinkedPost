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

export const user_preferences = pgTable('user_preferences',{
    id : uuid().primaryKey().defaultRandom(),

    user_id : uuid().references(()=>users.id),

    auto_publish_enabled : boolean("auto_publish_enabled").default(false),
    review_windows_hours : integer("review_window_hours").default(24),

    post_length : postLengthEnum('post_length').default('medium'),
    post_language : languageEnum('post_language').default('English'),

    hashtag_enabled : boolean('hashtag_enabled').default(true),
    emoji_enabled : boolean("emoji_enabled").default(false),

    email_notification_enabled : boolean("email_notification_enabled").default(true),

    created_at : timestamp("created_at", {withTimezone : true}).defaultNow(),
  updated_at : timestamp('updated_at',{withTimezone : true}).$onUpdate(()=> new Date())
})