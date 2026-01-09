# Setup de Sentry

Este documento describe cómo integrar Sentry en la aplicación.

## Instalación

Las dependencias ya están agregadas al `package.json`. Ejecuta:

```bash
npm install
```

Esto instalará:
- `@sentry/node` - SDK principal de Sentry para Node.js
- `@sentry/profiling-node` - Profiling de performance

## Instalación de Dependencias

Primero, instala las dependencias de Sentry:

```bash
npm install
```

Esto instalará:
- `@sentry/node` - SDK principal de Sentry para Node.js
- `@sentry/profiling-node` - Profiling de performance

## Configuración

### 1. Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto con las siguientes variables:

```bash
# Server Configuration
PORT=3001
NODE_ENV=development

# Sentry Configuration
# Get your DSN from: https://sentry.io/settings/[YOUR_ORG]/projects/[YOUR_PROJECT]/keys/
SENTRY_DSN=your_sentry_dsn_here
SENTRY_ENVIRONMENT=development
SENTRY_ENABLED=true
SENTRY_TRACES_SAMPLE_RATE=1.0
SENTRY_PROFILES_SAMPLE_RATE=1.0
```

**Nota:** Asegúrate de agregar `.env` al `.gitignore` para no subir tus credenciales.

Configura las siguientes variables:

- `SENTRY_DSN`: Tu DSN de Sentry (obtener de https://sentry.io/settings/[ORG]/projects/[PROJECT]/keys/)
- `SENTRY_ENVIRONMENT`: Ambiente (development, staging, production)
- `SENTRY_ENABLED`: Habilitar/deshabilitar Sentry (true/false)
- `SENTRY_TRACES_SAMPLE_RATE`: Tasa de muestreo para performance (0.0 a 1.0)
- `SENTRY_PROFILES_SAMPLE_RATE`: Tasa de muestreo para profiling (0.0 a 1.0)

### 2. Inicialización en la Aplicación

En `src/index.ts`, descomenta las siguientes líneas:

1. **Import de middleware**:
```typescript
import { sentryRequestHandler, sentryErrorHandler, sentryContextMiddleware } from "./middleware/sentry.middleware";
```

2. **Inicialización de Sentry** (antes de crear la app de Express):
```typescript
initializeSentry({
  dsn: config.sentry.dsn,
  environment: config.sentry.environment,
  enabled: config.sentry.enabled,
  tracesSampleRate: config.sentry.tracesSampleRate,
  profilesSampleRate: config.sentry.profilesSampleRate,
});
```

3. **Request Handler** (primer middleware):
```typescript
app.use(sentryRequestHandler);
```

4. **Context Middleware** (opcional, después de cors):
```typescript
app.use(sentryContextMiddleware);
```

5. **Error Handler** (después de todas las rutas):
```typescript
app.use(sentryErrorHandler);
```

## Uso Manual

### Capturar Excepciones

```typescript
import { captureException } from "./middleware/sentry.middleware";

try {
  // código que puede fallar
} catch (error) {
  captureException(error as Error, { 
    context: "additional context",
    userId: "123" 
  });
}
```

### Capturar Mensajes

```typescript
import { captureMessage } from "./middleware/sentry.middleware";

captureMessage("Something important happened", "info", {
  customData: "value"
});
```

### Agregar Contexto Personalizado

```typescript
import * as Sentry from "@sentry/node";

Sentry.setTag("feature", "metrics");
Sentry.setUser({ id: "123", email: "user@example.com" });
Sentry.setContext("custom", { key: "value" });
```

## Archivos Preparados

- `src/config/sentry.config.ts` - Configuración de inicialización de Sentry
- `src/config/environment.ts` - Carga de variables de entorno
- `src/middleware/sentry.middleware.ts` - Middlewares y helpers para Express
- `.env.example` - Ejemplo de variables de entorno

## Orden de Middlewares

El orden correcto de middlewares debe ser:

1. `sentryRequestHandler` (primero)
2. `express.json()`
3. `cors()`
4. `sentryContextMiddleware` (opcional)
5. Rutas de la aplicación
6. `sentryErrorHandler` (antes de otros error handlers)
7. Otros error handlers

## Notas

- Sentry solo se inicializa si `SENTRY_ENABLED=true` y `SENTRY_DSN` está configurado
- En desarrollo, considera usar `tracesSampleRate: 0.1` (10%) para reducir costo
- En producción, ajusta las tasas de muestreo según tus necesidades

