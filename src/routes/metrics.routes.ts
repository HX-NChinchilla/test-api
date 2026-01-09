import { Router } from "express";
import { MetricsController } from "../controllers/metrics.controller";

export const createMetricsRoutes = (
  metricsController: MetricsController
): Router => {
  const router = Router();

  router.get("/", (req, res) => metricsController.get(req, res));

  return router;
};
