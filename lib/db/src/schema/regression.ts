import { pgTable, serial, text, timestamp, real, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const regressionTestsTable = pgTable("regression_tests", {
  id: serial("id").primaryKey(),
  metricType: text("metric_type").notNull(),
  currentVersion: text("current_version").notNull(),
  currentValue: real("current_value").notNull(),
  baselineValue: real("baseline_value").notNull(),
  previousValue: real("previous_value").notNull(),
  regressionDetected: boolean("regression_detected").notNull().default(false),
  deltaFromBaseline: real("delta_from_baseline"),
  deltaFromPrevious: real("delta_from_previous"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertRegressionTestSchema = createInsertSchema(regressionTestsTable).omit({ id: true, createdAt: true });
export type InsertRegressionTest = z.infer<typeof insertRegressionTestSchema>;
export type RegressionTest = typeof regressionTestsTable.$inferSelect;
