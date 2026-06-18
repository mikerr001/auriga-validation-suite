import { Router, type IRouter } from "express";
import healthRouter from "./health";
import validationRunsRouter from "./validation-runs";
import metricsRouter from "./metrics";
import fieldTrialsRouter from "./field-trials";
import accessibilityRouter from "./accessibility";
import researchDebtRouter from "./research-debt";
import regressionRouter from "./regression";
import readinessRouter from "./readiness";
import observatoryRouter from "./observatory";

const router: IRouter = Router();

router.use(healthRouter);
router.use(validationRunsRouter);
router.use(metricsRouter);
router.use(fieldTrialsRouter);
router.use(accessibilityRouter);
router.use(researchDebtRouter);
router.use(regressionRouter);
router.use(readinessRouter);
router.use(observatoryRouter);

export default router;
