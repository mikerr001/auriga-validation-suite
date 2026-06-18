import { Router, type IRouter } from "express";
import { sql, eq } from "drizzle-orm";
import { db, validationRunsTable, regressionTestsTable, researchDebtTable, metricsTable } from "@workspace/db";
import { GetObservatoryDashboardResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/observatory", async (_req, res): Promise<void> => {
  const [failures, regressions, debtItems, allMetrics, allRuns] = await Promise.all([
    db.select()
      .from(validationRunsTable)
      .where(eq(validationRunsTable.status, "failed"))
      .orderBy(sql`${validationRunsTable.updatedAt} DESC`)
      .limit(5),
    db.select()
      .from(regressionTestsTable)
      .where(eq(regressionTestsTable.regressionDetected, true))
      .orderBy(sql`${regressionTestsTable.createdAt} DESC`)
      .limit(5),
    db.select()
      .from(researchDebtTable)
      .where(eq(researchDebtTable.status, "open"))
      .orderBy(sql`${researchDebtTable.createdAt} DESC`)
      .limit(10),
    db.select().from(metricsTable),
    db.select().from(validationRunsTable),
  ]);

  const coverageMap: Record<string, number> = {
    unit: 0, integration: 0, simulation: 0, field: 0, user: 0, scientific: 0,
  };
  for (const run of allRuns) {
    if (run.type in coverageMap) coverageMap[run.type]++;
  }

  const passedCount = allRuns.filter(r => r.status === "passed").length;
  const overallScore = allRuns.length > 0
    ? Math.round((passedCount / allRuns.length) * 100)
    : 0;

  let status = "healthy";
  if (overallScore < 50) status = "critical";
  else if (overallScore < 80) status = "warning";

  res.json(GetObservatoryDashboardResponse.parse({
    recentFailures: failures.map(f => ({
      id: f.id,
      name: f.name,
      type: f.type,
      failedAt: (f.updatedAt ?? f.createdAt).toISOString(),
    })),
    metricRegressions: regressions.map(r => ({
      id: r.id,
      metricType: r.metricType,
      deltaFromBaseline: r.deltaFromBaseline ?? 0,
      detectedAt: r.createdAt.toISOString(),
    })),
    openResearchDebt: debtItems.map(d => ({
      id: d.id,
      title: d.title,
      severity: d.severity,
      category: d.category,
    })),
    validationCoverage: coverageMap as {
      unit: number; integration: number; simulation: number; field: number; user: number; scientific: number;
    },
    systemHealth: { overallScore, status },
  }));
});

export default router;
