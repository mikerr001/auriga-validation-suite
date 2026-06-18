import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, validationRunsTable } from "@workspace/db";
import {
  ListValidationRunsQueryParams,
  CreateValidationRunBody,
  GetValidationRunParams,
  GetValidationRunResponse,
  UpdateValidationRunParams,
  UpdateValidationRunBody,
  UpdateValidationRunResponse,
  DeleteValidationRunParams,
  ListValidationRunsResponse,
  GetValidationRunStatsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/validation-runs", async (req, res): Promise<void> => {
  const query = ListValidationRunsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  let q = db.select().from(validationRunsTable).$dynamic();
  if (query.data.type) {
    q = q.where(eq(validationRunsTable.type, query.data.type));
  } else if (query.data.status) {
    q = q.where(eq(validationRunsTable.status, query.data.status));
  }

  const runs = await q.orderBy(sql`${validationRunsTable.createdAt} DESC`);
  res.json(ListValidationRunsResponse.parse(runs.map(r => ({
    ...r,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt?.toISOString() ?? null,
  }))));
});

router.post("/validation-runs", async (req, res): Promise<void> => {
  const parsed = CreateValidationRunBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [run] = await db.insert(validationRunsTable).values(parsed.data).returning();
  res.status(201).json(GetValidationRunResponse.parse({
    ...run,
    createdAt: run.createdAt.toISOString(),
    updatedAt: run.updatedAt?.toISOString() ?? null,
  }));
});

router.get("/validation-runs/stats", async (_req, res): Promise<void> => {
  const runs = await db.select().from(validationRunsTable);

  const typeMap: Record<string, { count: number; passed: number; failed: number }> = {};
  const statusMap: Record<string, number> = {};

  for (const run of runs) {
    if (!typeMap[run.type]) typeMap[run.type] = { count: 0, passed: 0, failed: 0 };
    typeMap[run.type].count++;
    if (run.status === "passed") typeMap[run.type].passed++;
    if (run.status === "failed") typeMap[run.type].failed++;

    statusMap[run.status] = (statusMap[run.status] ?? 0) + 1;
  }

  const passed = runs.filter(r => r.status === "passed").length;
  const passRate = runs.length > 0 ? (passed / runs.length) * 100 : 0;

  res.json(GetValidationRunStatsResponse.parse({
    byType: Object.entries(typeMap).map(([type, s]) => ({ type, ...s })),
    byStatus: Object.entries(statusMap).map(([status, count]) => ({ status, count })),
    totalRuns: runs.length,
    passRate,
  }));
});

router.get("/validation-runs/:id", async (req, res): Promise<void> => {
  const params = GetValidationRunParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [run] = await db.select().from(validationRunsTable).where(eq(validationRunsTable.id, params.data.id));
  if (!run) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json(GetValidationRunResponse.parse({
    ...run,
    createdAt: run.createdAt.toISOString(),
    updatedAt: run.updatedAt?.toISOString() ?? null,
  }));
});

router.patch("/validation-runs/:id", async (req, res): Promise<void> => {
  const params = UpdateValidationRunParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateValidationRunBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [run] = await db
    .update(validationRunsTable)
    .set(parsed.data)
    .where(eq(validationRunsTable.id, params.data.id))
    .returning();

  if (!run) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json(UpdateValidationRunResponse.parse({
    ...run,
    createdAt: run.createdAt.toISOString(),
    updatedAt: run.updatedAt?.toISOString() ?? null,
  }));
});

router.delete("/validation-runs/:id", async (req, res): Promise<void> => {
  const params = DeleteValidationRunParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [run] = await db
    .delete(validationRunsTable)
    .where(eq(validationRunsTable.id, params.data.id))
    .returning();

  if (!run) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
