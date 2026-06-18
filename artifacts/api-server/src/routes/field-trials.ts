import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, fieldTrialsTable } from "@workspace/db";
import {
  CreateFieldTrialBody,
  GetFieldTrialParams,
  GetFieldTrialResponse,
  UpdateFieldTrialParams,
  UpdateFieldTrialBody,
  UpdateFieldTrialResponse,
  DeleteFieldTrialParams,
  ListFieldTrialsResponse,
  GetFieldTrialStatsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function serializeTrial(t: typeof fieldTrialsTable.$inferSelect) {
  return {
    ...t,
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt?.toISOString() ?? null,
    conductedAt: t.conductedAt?.toISOString() ?? null,
  };
}

router.get("/field-trials", async (_req, res): Promise<void> => {
  const trials = await db
    .select()
    .from(fieldTrialsTable)
    .orderBy(sql`${fieldTrialsTable.createdAt} DESC`);
  res.json(ListFieldTrialsResponse.parse(trials.map(serializeTrial)));
});

router.post("/field-trials", async (req, res): Promise<void> => {
  const parsed = CreateFieldTrialBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = {
    ...parsed.data,
    conductedAt: parsed.data.conductedAt ? new Date(parsed.data.conductedAt) : undefined,
  };

  const [trial] = await db.insert(fieldTrialsTable).values(data).returning();
  res.status(201).json(GetFieldTrialResponse.parse(serializeTrial(trial)));
});

router.get("/field-trials/stats", async (_req, res): Promise<void> => {
  const trials = await db.select().from(fieldTrialsTable);

  const envMap: Record<string, { count: number; participants: number }> = {};
  const userTypeMap: Record<string, number> = {};
  let totalParticipants = 0;

  for (const t of trials) {
    if (!envMap[t.environment]) envMap[t.environment] = { count: 0, participants: 0 };
    envMap[t.environment].count++;
    envMap[t.environment].participants += t.participantCount;

    userTypeMap[t.userType] = (userTypeMap[t.userType] ?? 0) + 1;
    totalParticipants += t.participantCount;
  }

  const completedTrials = trials.filter(t => t.status === "completed").length;

  res.json(GetFieldTrialStatsResponse.parse({
    byEnvironment: Object.entries(envMap).map(([environment, d]) => ({ environment, ...d })),
    byUserType: Object.entries(userTypeMap).map(([userType, count]) => ({ userType, count })),
    totalParticipants,
    completedTrials,
  }));
});

router.get("/field-trials/:id", async (req, res): Promise<void> => {
  const params = GetFieldTrialParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [trial] = await db
    .select()
    .from(fieldTrialsTable)
    .where(eq(fieldTrialsTable.id, params.data.id));

  if (!trial) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json(GetFieldTrialResponse.parse(serializeTrial(trial)));
});

router.patch("/field-trials/:id", async (req, res): Promise<void> => {
  const params = UpdateFieldTrialParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateFieldTrialBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = {
    ...parsed.data,
    conductedAt: parsed.data.conductedAt ? new Date(parsed.data.conductedAt) : undefined,
  };

  const [trial] = await db
    .update(fieldTrialsTable)
    .set(data)
    .where(eq(fieldTrialsTable.id, params.data.id))
    .returning();

  if (!trial) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json(UpdateFieldTrialResponse.parse(serializeTrial(trial)));
});

router.delete("/field-trials/:id", async (req, res): Promise<void> => {
  const params = DeleteFieldTrialParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [trial] = await db
    .delete(fieldTrialsTable)
    .where(eq(fieldTrialsTable.id, params.data.id))
    .returning();

  if (!trial) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
