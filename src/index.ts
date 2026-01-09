import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import { createMetricsRoutes } from "./routes/metrics.routes";
import { loadEnvironmentConfig } from "./config/environment";
import { DependenciesFactory } from "./factories/dependencies.factory";
import { swaggerSpec } from "./config/swagger.config";
// TODO: Uncomment when ready to integrate Sentry
// import { initializeSentry } from "./config/sentry.config";
// import { sentryRequestHandler, sentryErrorHandler, sentryContextMiddleware } from "./middleware/sentry.middleware";

// Load environment configuration
const config = loadEnvironmentConfig();

// TODO: Initialize Sentry - Uncomment when ready to integrate
// initializeSentry({
//   dsn: config.sentry.dsn,
//   environment: config.sentry.environment,
//   enabled: config.sentry.enabled,
//   tracesSampleRate: config.sentry.tracesSampleRate,
//   profilesSampleRate: config.sentry.profilesSampleRate,
// });

const app = express();

// TODO: Add Sentry request handler - Must be the first middleware
// app.use(sentryRequestHandler);

app.use(express.json());
app.use(cors());

// Swagger UI Documentation
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: ".swagger-ui .topbar { display: none }",
  customSiteTitle: "Bookshop API Documentation",
}));

// Swagger JSON endpoint
app.get("/api-docs.json", (req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.send(swaggerSpec);
});

// TODO: Add Sentry context middleware - Optional, adds custom context
// app.use(sentryContextMiddleware);

// Create dependencies using factory pattern (respects DIP - Dependency Inversion Principle)
// This abstracts concrete implementations and allows for easy swapping of implementations
const { metricsController } = DependenciesFactory.createDependencies();
app.use("/", createMetricsRoutes(metricsController));

// TODO: Add Sentry error handler - Must be after all routes and before other error handlers
// app.use(sentryErrorHandler);

app.listen(config.port, () => {
  console.log(`Server running on port ${config.port}`);
});

export { app };
