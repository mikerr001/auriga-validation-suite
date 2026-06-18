import { pgTable, serial, text, timestamp, real, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const accessibilityEvaluationsTable = pgTable("accessibility_evaluations", {
  id: serial("id").primaryKey(),
  trialId: integer("trial_id").notNull(),
  participantId: text("participant_id").notNull(),
  usabilityScore: real("usability_score").notNull(),
  cognitiveLoadScore: real("cognitive_load_score").notNull(),
  guidanceClarityScore: real("guidance_clarity_score").notNull(),
  audioEffectivenessScore: real("audio_effectiveness_score").notNull(),
  hapticEffectivenessScore: real("haptic_effectiveness_score").notNull(),
  trustworthinessScore: real("trustworthiness_score").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertAccessibilityEvaluationSchema = createInsertSchema(accessibilityEvaluationsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertAccessibilityEvaluation = z.infer<typeof insertAccessibilityEvaluationSchema>;
export type AccessibilityEvaluation = typeof accessibilityEvaluationsTable.$inferSelect;
