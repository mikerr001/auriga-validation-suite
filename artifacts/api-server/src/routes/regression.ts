import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, regressionTestsTable } from "@workspace/db";
import {
  CreateRegressionTestBody,
  DeleteRegressionTestParams,
  ListRegressionTestsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function serialize(r: typeof regressionTestsTable.$inferSelect) {
  return {
    ...r,
    createdAt: r.createdAt.toISOString(),
  };
}

router.get("/regression", async (_req, res): Promise<void> => {
  const tests = await db
    .select()
    .from(regressionTestsTable)
    .orderBy(sql`${regressionTestsTable.createdAt} DESC`);
  res.json(ListRegressionTestsResponse.parse(tests.map(serialize)));
});

router.post("/regression", async (req, res): Promise<void> => {
  const parsed = CreateRegressionTestBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const deltaFromBaseline = parsed.data.currentValue - parsed.data.baselineValue;
  const deltaFromPrevious = parsed.data.currentValue - parsed.data.previousValue;
  // Regression = current is worse than both baseline and previous by >2%
  const regressionDetected =
    deltaFromBaseline < -0.02 * parsed.data.baselineValue &&
    deltaFromPrevious < -0.02 * parsed.data.previousValue;

  const [test] = await db
    .insert(regressionTestsTable)
    .values({
      ...parsed.data,
      deltaFromBaseline,
      deltaFromPrevious,
      regressionDetected,
    })
    .returning();

  res.status(201).json(serialize(test));
});

router.delete("/regression/:id", async (req, res): Promise<void> => {
  const params = DeleteRegressionTestParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [test] = await db
    .delete(regressionTestsTable)
    .where(eq(regressionTestsTable.id, params.data.id))
    .returning();

  if (!test) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
