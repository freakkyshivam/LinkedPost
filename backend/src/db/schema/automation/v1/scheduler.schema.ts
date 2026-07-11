import {
  uuid,
  pgTable,
  timestamp,
  boolean,
  varchar,
  integer,
  unique,
  index,
} from "drizzle-orm/pg-core";
import users from "../../auth/v1/user.schema.js";
import { topics } from "../../post/v1/topics.schema.js";

export const scheduler = pgTable(
  "scheduler",
  {
    id: uuid().primaryKey().defaultRandom().notNull(),
    user_id: uuid("user_id")
      .references(() => users.id)
      .notNull(),
    topic_id: uuid("topic_id")
      .references(() => topics.id)
      .notNull(),

    cron_time: varchar("cron_time").notNull(),
    is_active: boolean("is_active").default(true),

    last_run_time: timestamp("last_run_time", { withTimezone: true }),
    next_run_time: timestamp("next_run_time", { withTimezone: true }).notNull(),

    schedule_option: varchar("schedule_option", { length: 20 }).notNull(),
    hour: integer("hour").notNull(),
    minute: integer("minute").notNull(),

    created_at: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true }).$onUpdate(
      () => new Date(),
    ),
  },
  (table) => [
    unique().on(table.topic_id),
    index().on(table.user_id),
    index().on(table.next_run_time),
  ],
);
