import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const researchDebtTable = pgTable("research_debt", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  severity: text("severity").notNull(),
  status: text("status").notNull().default("open"),
  description: text("description"),
  affectedMetrics: text("affected_metrics"),
  resolution: text("resolution"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertResearchDebtSchema = createInsertSchema(researchDebtTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertResearchDebt = z.infer<typeof insertResearchDebtSchema>;
export type ResearchDebt = typeof researchDebtTable.$inferSelect;
