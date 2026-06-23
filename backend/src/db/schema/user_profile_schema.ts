import {
  pgTable,
  uuid,
  varchar,
  timestamp,
  pgEnum,
  boolean,
} from "drizzle-orm/pg-core";

import users from "./user_schema.js";

export const roleEnum = pgEnum("role_enum", [
  "Student",
  "Developer",
  "Job Seeker",
  "Intern",
  "HR",
  "Founder",
  "Freelancer",
  "Other",
]);

export const toneEnum = pgEnum('tone_enum',[
    'Professional', 
    'Casual', 
    'Technical', 
    'Storytelling', 
    'Motivational',
    'Other'
])

export const user_profile = pgTable("user_profile", {
  id: uuid().primaryKey().defaultRandom().unique(),

  user_id : uuid("user_id").references(()=>users.id).notNull(),

  role: roleEnum('role').default('Student').notNull(),
  tone : toneEnum('tone').default('Professional').notNull(),

  focus : varchar("focus", {length : 255}).notNull(),
  goal : varchar("goal", {length : 255}).notNull(),

  onboarding_complete : boolean('onboarding_complete').default(false),

  created_at : timestamp("created_at", {withTimezone : true}).defaultNow(),
  updated_at : timestamp('updated_at',{withTimezone : true}).$onUpdate(()=> new Date())
});
