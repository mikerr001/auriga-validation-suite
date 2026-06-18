import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const readinessHistoryTable = pgTable("readiness_history", {
  id: serial("id").primaryKey(),
  level: text("level").notNull(),
  notes: text("notes"),
  setAt: timestamp("set_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertReadinessHistorySchema = createInsertSchema(readinessHistoryTable).omit({ id: true, setAt: true });
export type InsertReadinessHistory = z.infer<typeof insertReadinessHistorySchema>;
export type ReadinessHistory = typeof readinessHistoryTable.$inferSelect;
