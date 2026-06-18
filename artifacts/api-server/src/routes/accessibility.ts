import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, accessibilityEvaluationsTable } from "@workspace/db";
import {
  CreateAccessibilityEvaluationBody,
  GetAccessibilityEvaluationParams,
  GetAccessibilityEvaluationResponse,
  UpdateAccessibilityEvaluationParams,
  UpdateAccessibilityEvaluationBody,
  UpdateAccessibilityEvaluationResponse,
  DeleteAccessibilityEvaluationParams,
  ListAccessibilityEvaluationsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function serialize(e: typeof accessibilityEvaluationsTable.$inferSelect) {
  return {
    ...e,
    createdAt: e.createdAt.toISOString(),
    updatedAt: e.updatedAt?.toISOString() ?? null,
  };
}

router.get("/accessibility", async (_req, res): Promise<void> => {
  const evals = await db
    .select()
    .from(accessibilityEvaluationsTable)
    .orderBy(sql`${accessibilityEvaluationsTable.createdAt} DESC`);
  res.json(ListAccessibilityEvaluationsResponse.parse(evals.map(serialize)));
});

router.post("/accessibility", async (req, res): Promise<void> => {
  const parsed = CreateAccessibilityEvaluationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [ev] = await db.insert(accessibilityEvaluationsTable).values(parsed.data).returning();
  res.status(201).json(GetAccessibilityEvaluationResponse.parse(serialize(ev)));
});

router.get("/accessibility/:id", async (req, res): Promise<void> => {
  const params = GetAccessibilityEvaluationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [ev] = await db
    .select()
    .from(accessibilityEvaluationsTable)
    .where(eq(accessibilityEvaluationsTable.id, params.data.id));

  if (!ev) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json(GetAccessibilityEvaluationResponse.parse(serialize(ev)));
});

router.patch("/accessibility/:id", async (req, res): Promise<void> => {
  const params = UpdateAccessibilityEvaluationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateAccessibilityEvaluationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [ev] = await db
    .update(accessibilityEvaluationsTable)
    .set(parsed.data)
    .where(eq(accessibilityEvaluationsTable.id, params.data.id))
    .returning();

  if (!ev) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json(UpdateAccessibilityEvaluationResponse.parse(serialize(ev)));
});

router.delete("/accessibility/:id", async (req, res): Promise<void> => {
  const params = DeleteAccessibilityEvaluationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [ev] = await db
    .delete(accessibilityEvaluationsTable)
    .where(eq(accessibilityEvaluationsTable.id, params.data.id))
    .returning();

  if (!ev) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
