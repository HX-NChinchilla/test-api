import { Router } from "express";
import { createMetricsRoutes } from "./metrics.routes";

export const router = Router();

// Register all routes
router.use("/educabot/books", createMetricsRoutes);
