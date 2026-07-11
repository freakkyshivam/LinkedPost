import {
  pgTable,
  uuid,
  varchar,
  timestamp,
  pgEnum,
  boolean,
} from "drizzle-orm/pg-core";

import users from "../../auth/v1/user.schema.js";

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

export const user_persona = pgTable("user_persona", {
  id: uuid().primaryKey().defaultRandom(),

  user_id : uuid("user_id").references(()=>users.id).notNull(),

  role: roleEnum('role').default('Student').notNull(),
  focus : varchar("focus", {length : 255}).notNull(),
  goal : varchar("goal", {length : 255}).notNull(),

  onboarding_complete : boolean('onboarding_complete').default(false),

  created_at : timestamp("created_at", {withTimezone : true}).defaultNow(),
  updated_at : timestamp('updated_at',{withTimezone : true}).$onUpdate(()=> new Date())
});
