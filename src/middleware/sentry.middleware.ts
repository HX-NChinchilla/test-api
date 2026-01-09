import { Request, Response, NextFunction } from "express";
import * as Sentry from "@sentry/node";

/**
 * Sentry error handling middleware for Express
 * Should be placed after all routes and before error handlers
 */
export const sentryErrorHandler = Sentry.Handlers.errorHandler({
  // Customize error handling behavior
  shouldHandleError(error) {
    // Only report errors that should be tracked
    return true;
  },
});

/**
 * Sentry request handler middleware for Express
 * Should be placed before all routes
 */
export const sentryRequestHandler = Sentry.Handlers.requestHandler({
  // Configure request context
  user: true, // Include user info if available
  ip: true, // Include IP address
  request: true, // Include request data
  serverName: true, // Include server name
  transaction: true, // Include transaction name
});

/**
 * Express middleware to add custom context to Sentry
 */
export function sentryContextMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // Add custom tags
  Sentry.setTag("http.method", req.method);
  Sentry.setTag("http.url", req.url);

  // Add custom context
  Sentry.setContext("request", {
    method: req.method,
    url: req.url,
    query: req.query,
    headers: {
      "user-agent": req.get("user-agent"),
      "content-type": req.get("content-type"),
    },
  });

  next();
}

/**
 * Helper function to capture exceptions manually
 */
export function captureException(error: Error, context?: Record<string, unknown>): void {
  if (context) {
    Sentry.setContext("additional_context", context);
  }
  Sentry.captureException(error);
}

/**
 * Helper function to capture messages manually
 */
export function captureMessage(
  message: string,
  level: Sentry.SeverityLevel = "info",
  context?: Record<string, unknown>
): void {
  if (context) {
    Sentry.setContext("additional_context", context);
  }
  Sentry.captureMessage(message, level);
}

