import { pgTable, serial, text, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const fieldTrialsTable = pgTable("field_trials", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  environment: text("environment").notNull(),
  participantCount: integer("participant_count").notNull().default(1),
  userType: text("user_type").notNull().default("single"),
  status: text("status").notNull().default("planned"),
  sessionCount: integer("session_count").notNull().default(1),
  isLongitudinal: boolean("is_longitudinal").notNull().default(false),
  location: text("location"),
  notes: text("notes"),
  conductedAt: timestamp("conducted_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertFieldTrialSchema = createInsertSchema(fieldTrialsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertFieldTrial = z.infer<typeof insertFieldTrialSchema>;
export type FieldTrial = typeof fieldTrialsTable.$inferSelect;
