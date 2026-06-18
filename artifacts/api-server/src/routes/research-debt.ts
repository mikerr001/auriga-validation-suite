import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, researchDebtTable } from "@workspace/db";
import {
  CreateResearchDebtItemBody,
  UpdateResearchDebtItemParams,
  UpdateResearchDebtItemBody,
  UpdateResearchDebtItemResponse,
  DeleteResearchDebtItemParams,
  ListResearchDebtItemsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function serialize(item: typeof researchDebtTable.$inferSelect) {
  return {
    ...item,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt?.toISOString() ?? null,
  };
}

router.get("/research-debt", async (_req, res): Promise<void> => {
  const items = await db
    .select()
    .from(researchDebtTable)
    .orderBy(sql`${researchDebtTable.createdAt} DESC`);
  res.json(ListResearchDebtItemsResponse.parse(items.map(serialize)));
});

router.post("/research-debt", async (req, res): Promise<void> => {
  const parsed = CreateResearchDebtItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [item] = await db.insert(researchDebtTable).values(parsed.data).returning();
  res.status(201).json(serialize(item));
});

router.patch("/research-debt/:id", async (req, res): Promise<void> => {
  const params = UpdateResearchDebtItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateResearchDebtItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [item] = await db
    .update(researchDebtTable)
    .set(parsed.data)
    .where(eq(researchDebtTable.id, params.data.id))
    .returning();

  if (!item) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json(UpdateResearchDebtItemResponse.parse(serialize(item)));
});

router.delete("/research-debt/:id", async (req, res): Promise<void> => {
  const params = DeleteResearchDebtItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [item] = await db
    .delete(researchDebtTable)
    .where(eq(researchDebtTable.id, params.data.id))
    .returning();

  if (!item) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
