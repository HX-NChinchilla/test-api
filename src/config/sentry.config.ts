import * as Sentry from "@sentry/node";
import { nodeProfilingIntegration } from "@sentry/profiling-node";

export interface SentryConfig {
  dsn?: string;
  environment?: string;
  release?: string;
  tracesSampleRate?: number;
  profilesSampleRate?: number;
  enabled?: boolean;
}

/**
 * Initialize Sentry for error tracking and performance monitoring
 * @param config Sentry configuration options
 */
export function initializeSentry(config: SentryConfig): void {
  const {
    dsn,
    environment = process.env.NODE_ENV || "development",
    release = process.env.npm_package_version || "1.0.0",
    tracesSampleRate = 1.0,
    profilesSampleRate = 1.0,
    enabled = true,
  } = config;

  if (!enabled || !dsn) {
    console.log("Sentry is disabled or DSN not provided");
    return;
  }

  Sentry.init({
    dsn,
    environment,
    release,
    integrations: [
      // Enable HTTP instrumentation
      Sentry.httpIntegration(),
      // Enable profiling
      nodeProfilingIntegration(),
    ],
    // Performance Monitoring
    tracesSampleRate,
    // Set sampling rate for profiling
    profilesSampleRate,
    // Additional options
    beforeSend(event, hint) {
      // Optional: filter or modify events before sending
      return event;
    },
    ignoreErrors: [
      // Errors to ignore (e.g., 404s, validation errors)
      "ValidationError",
      "NotFoundError",
    ],
  });

  console.log(`Sentry initialized for environment: ${environment}`);
}

/**
 * Get Sentry instance for manual error reporting
 */
export function getSentryInstance(): typeof Sentry {
  return Sentry;
}

