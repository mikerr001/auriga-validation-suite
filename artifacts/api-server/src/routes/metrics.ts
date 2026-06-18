import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, metricsTable } from "@workspace/db";
import {
  ListMetricsQueryParams,
  CreateMetricBody,
  DeleteMetricParams,
  ListMetricsResponse,
  GetMetricsSummaryResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/metrics", async (req, res): Promise<void> => {
  const query = ListMetricsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  let q = db.select().from(metricsTable).$dynamic();
  if (query.data.runId) {
    q = q.where(eq(metricsTable.runId, query.data.runId));
  } else if (query.data.metricType) {
    q = q.where(eq(metricsTable.metricType, query.data.metricType));
  }

  const metrics = await q.orderBy(sql`${metricsTable.createdAt} DESC`);
  res.json(ListMetricsResponse.parse(metrics.map(m => ({
    ...m,
    createdAt: m.createdAt.toISOString(),
  }))));
});

router.get("/metrics/summary", async (_req, res): Promise<void> => {
  const metrics = await db.select().from(metricsTable);

  const typeMap: Record<string, { values: number[]; unit: string; confidences: number[] }> = {};
  for (const m of metrics) {
    if (!typeMap[m.metricType]) typeMap[m.metricType] = { values: [], unit: m.unit, confidences: [] };
    typeMap[m.metricType].values.push(m.value);
    if (m.confidence != null) typeMap[m.metricType].confidences.push(m.confidence);
  }

  const byType = Object.entries(typeMap).map(([metricType, data]) => {
    const { values, unit } = data;
    const average = values.reduce((a, b) => a + b, 0) / values.length;
    return {
      metricType,
      average,
      min: Math.min(...values),
      max: Math.max(...values),
      count: values.length,
      unit,
    };
  });

  // Confidence calibration: compare declared confidence vs pass rate proxy
  const allWithConfidence = metrics.filter(m => m.confidence != null);
  const avgDeclared = allWithConfidence.length > 0
    ? allWithConfidence.reduce((sum, m) => sum + (m.confidence ?? 0), 0) / allWithConfidence.length
    : 0;
  const avgActual = byType.length > 0
    ? byType.reduce((sum, t) => sum + Math.min(t.average / 100, 1), 0) / byType.length
    : 0;
  const calibrationScore = avgDeclared > 0 ? 1 - Math.abs(avgDeclared - avgActual) / avgDeclared : 0;

  // Trend: last 7 days
  const now = new Date();
  const recentTrend = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split("T")[0];
    const dayMetrics = metrics.filter(m => m.createdAt.toISOString().startsWith(dateStr));
    const avgValue = dayMetrics.length > 0
      ? dayMetrics.reduce((sum, m) => sum + m.value, 0) / dayMetrics.length
      : 0;
    recentTrend.push({ date: dateStr, avgValue });
  }

  res.json(GetMetricsSummaryResponse.parse({
    byType,
    confidenceCalibration: {
      averageDeclared: avgDeclared,
      averageActual: avgActual,
      calibrationScore,
    },
    recentTrend,
  }));
});

router.post("/metrics", async (req, res): Promise<void> => {
  const parsed = CreateMetricBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [metric] = await db.insert(metricsTable).values(parsed.data).returning();
  res.status(201).json({ ...metric, createdAt: metric.createdAt.toISOString() });
});

router.delete("/metrics/:id", async (req, res): Promise<void> => {
  const params = DeleteMetricParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [m] = await db.delete(metricsTable).where(eq(metricsTable.id, params.data.id)).returning();
  if (!m) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
