# Swagger/OpenAPI Documentation

Esta API está documentada con Swagger/OpenAPI 3.0.

## Instalación

Las dependencias de Swagger ya están agregadas al `package.json`. Ejecuta:

```bash
npm install
```

Esto instalará:

- `swagger-jsdoc` - Para generar la especificación OpenAPI desde comentarios JSDoc
- `swagger-ui-express` - Para servir la interfaz Swagger UI

## Acceso a la Documentación

Una vez que el servidor esté corriendo, puedes acceder a la documentación interactiva en:

- **Swagger UI**: http://localhost:3001/api-docs
- **Especificación JSON**: http://localhost:3001/api-docs.json

## Estructura

### Archivos de Configuración

- `src/config/swagger.config.ts` - Configuración principal de Swagger/OpenAPI
  - Define la información general de la API
  - Define los schemas (Book, MetricsResponse, ErrorResponse)
  - Configura los servidores y tags

### Documentación de Endpoints

Los endpoints se documentan usando comentarios JSDoc en los archivos de rutas:

- `src/routes/metrics.routes.ts` - Documentación del endpoint `/`

## Uso

1. **Iniciar el servidor**:

   ```bash
   npm run dev
   # o
   npm run build && npm start
   ```

2. **Acceder a Swagger UI**:
   Abre tu navegador en: http://localhost:3001/api-docs

3. **Probar endpoints**:
   - Usa la interfaz de Swagger UI para hacer pruebas directamente
   - Puedes ver ejemplos de request/response
   - Puedes ejecutar requests directamente desde la interfaz

## Documentar Nuevos Endpoints

Para documentar un nuevo endpoint, agrega comentarios JSDoc siguiendo el formato OpenAPI:

```typescript
/**
 * @swagger
 * /endpoint:
 *   get:
 *     summary: Descripción breve
 *     description: Descripción detallada
 *     tags: [TagName]
 *     parameters:
 *       - in: query
 *         name: paramName
 *         schema:
 *           type: string
 *         description: Descripción del parámetro
 *         required: false
 *     responses:
 *       200:
 *         description: Respuesta exitosa
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ResponseSchema'
 */
```

## Schemas Disponibles

- **Book**: Representa un libro con id, name, author, unitsSold y price
- **MetricsResponse**: Respuesta con métricas de libros
- **ErrorResponse**: Respuesta de error

## Customización

Puedes personalizar Swagger UI editando la configuración en `src/index.ts`:

```typescript
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customCss: ".swagger-ui .topbar { display: none }",
    customSiteTitle: "Bookshop API Documentation",
  })
);
```

## Recursos

- [OpenAPI 3.0 Specification](https://swagger.io/specification/)
- [Swagger JSDoc](https://github.com/Surnet/swagger-jsdoc)
- [Swagger UI Express](https://github.com/scottie1984/swagger-ui-express)
