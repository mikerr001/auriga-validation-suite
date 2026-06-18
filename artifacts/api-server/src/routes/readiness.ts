import { Router, type IRouter } from "express";
import { sql } from "drizzle-orm";
import { db, readinessHistoryTable, validationRunsTable, fieldTrialsTable, researchDebtTable, regressionTestsTable, accessibilityEvaluationsTable } from "@workspace/db";
import {
  SetReadinessLevelBody,
  GetReadinessReportResponse,
  SetReadinessLevelResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function buildReport() {
  const history = await db
    .select()
    .from(readinessHistoryTable)
    .orderBy(sql`${readinessHistoryTable.setAt} DESC`);

  const current = history[0]?.level ?? "prototype";

  // Criteria
  const runs = await db.select().from(validationRunsTable);
  const passedRuns = runs.filter(r => r.status === "passed").length;
  const validationRunsPassed = runs.length > 0 && passedRuns / runs.length >= 0.8;

  const trials = await db.select().from(fieldTrialsTable);
  const completedTrials = trials.filter(t => t.status === "completed").length;
  const fieldTrialsCompleted = completedTrials >= 3;

  const evals = await db.select().from(accessibilityEvaluationsTable);
  const avgAccessibility = evals.length > 0
    ? evals.reduce((sum, e) => {
        return sum + (
          e.usabilityScore +
          e.cognitiveLoadScore +
          e.guidanceClarityScore +
          e.audioEffectivenessScore +
          e.hapticEffectivenessScore +
          e.trustworthinessScore
        ) / 6;
      }, 0) / evals.length
    : 0;

  const regressions = await db.select().from(regressionTestsTable);
  const regressionsFree = !regressions.some(r => r.regressionDetected);

  const debt = await db.select().from(researchDebtTable);
  const criticalDebt = debt.filter(d => d.severity === "critical" && d.status === "open").length;

  return {
    currentLevel: current,
    levelHistory: history.map(h => ({
      level: h.level,
      setAt: h.setAt.toISOString(),
      notes: h.notes,
    })),
    criteria: {
      validationRunsPassed,
      fieldTrialsCompleted,
      accessibilityScore: avgAccessibility,
      regressionsFree,
      researchDebtCritical: criticalDebt,
    },
    updatedAt: (history[0]?.setAt ?? new Date()).toISOString(),
  };
}

router.get("/readiness", async (_req, res): Promise<void> => {
  const report = await buildReport();
  res.json(GetReadinessReportResponse.parse(report));
});

router.post("/readiness", async (req, res): Promise<void> => {
  const parsed = SetReadinessLevelBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  await db.insert(readinessHistoryTable).values({
    level: parsed.data.level,
    notes: parsed.data.notes,
  });

  const report = await buildReport();
  res.json(SetReadinessLevelResponse.parse(report));
});

export default router;
