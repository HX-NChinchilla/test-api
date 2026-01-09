export interface EnvironmentConfig {
  port: number;
  nodeEnv: string;
  sentry: {
    dsn?: string;
    environment?: string;
    enabled: boolean;
    tracesSampleRate?: number;
    profilesSampleRate?: number;
  };
}

/**
 * Load and validate environment configuration
 */
export function loadEnvironmentConfig(): EnvironmentConfig {
  return {
    port: Number(process.env.PORT) || 3001,
    nodeEnv: process.env.NODE_ENV || "development",
    sentry: {
      dsn: process.env.SENTRY_DSN,
      environment: process.env.SENTRY_ENVIRONMENT || process.env.NODE_ENV || "development",
      enabled: process.env.SENTRY_ENABLED !== "false" && !!process.env.SENTRY_DSN,
      tracesSampleRate: process.env.SENTRY_TRACES_SAMPLE_RATE
        ? Number(process.env.SENTRY_TRACES_SAMPLE_RATE)
        : 1.0,
      profilesSampleRate: process.env.SENTRY_PROFILES_SAMPLE_RATE
        ? Number(process.env.SENTRY_PROFILES_SAMPLE_RATE)
        : 1.0,
    },
  };
}

