import swaggerJsdoc from "swagger-jsdoc";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const swaggerDefinition = {
  openapi: "3.0.0",
  info: {
    title: "Bookshop API",
    version: "1.0.0",
    description:
      "API for calculating book metrics including mean units sold, cheapest book, and filtering books by author.",
    contact: {
      name: "API Support",
    },
  },
  servers: [
    {
      url: "http://localhost:3001",
      description: "Development server",
    },
  ],
  tags: [
    {
      name: "Metrics",
      description: "Book metrics endpoints",
    },
  ],
  paths: {
    "/": {
      get: {
        summary: "Get book metrics",
        description:
          "Calculate and return metrics about books including mean units sold, cheapest book, and optionally filter books by author",
        tags: ["Metrics"],
        parameters: [
          {
            in: "query",
            name: "author",
            schema: {
              type: "string",
            },
            description: "Filter books by author name (case-insensitive)",
            example: "J.R.R. Tolkien",
            required: false,
          },
        ],
        responses: {
          "200": {
            description: "Successful response with book metrics",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/MetricsResponse",
                },
                example: {
                  mean_units_sold: 59333333.333333336,
                  cheapest_book: {
                    id: "5",
                    name: "A Wizard of Earthsea",
                    author: "Ursula K. Le Guin",
                    unitsSold: 1000000,
                    price: 10,
                  },
                  books_written_by_author: [
                    {
                      id: "1",
                      name: "The Fellowship of the Ring",
                      author: "J.R.R. Tolkien",
                      unitsSold: 50000000,
                      price: 20,
                    },
                  ],
                },
              },
            },
          },
          "500": {
            description: "Internal server error",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ErrorResponse",
                },
              },
            },
          },
        },
      },
    },
  },
  components: {
    schemas: {
      Book: {
        type: "object",
        properties: {
          id: {
            type: "string",
            description: "Book unique identifier",
            example: "1",
          },
          name: {
            type: "string",
            description: "Book title",
            example: "The Fellowship of the Ring",
          },
          author: {
            type: "string",
            description: "Book author",
            example: "J.R.R. Tolkien",
          },
          unitsSold: {
            type: "number",
            description: "Number of units sold",
            example: 50000000,
          },
          price: {
            type: "number",
            description: "Book price",
            example: 20,
          },
        },
        required: ["id", "name", "author", "unitsSold", "price"],
      },
      MetricsResponse: {
        type: "object",
        properties: {
          mean_units_sold: {
            type: "number",
            description: "Average units sold across all books",
            example: 59333333.333333336,
          },
          cheapest_book: {
            oneOf: [
              {
                $ref: "#/components/schemas/Book",
              },
              {
                type: "null",
              },
            ],
            description:
              "Book with the lowest price, or null if no books available",
            nullable: true,
          },
          books_written_by_author: {
            type: "array",
            items: {
              $ref: "#/components/schemas/Book",
            },
            description:
              "Array of books written by the specified author (empty if no author query parameter provided)",
            example: [],
          },
        },
        required: [
          "mean_units_sold",
          "cheapest_book",
          "books_written_by_author",
        ],
      },
      ErrorResponse: {
        type: "object",
        properties: {
          mean_units_sold: {
            type: "number",
            example: 0,
          },
          cheapest_book: {
            type: "null",
            nullable: true,
          },
          books_written_by_author: {
            type: "array",
            items: {},
            example: [],
          },
        },
      },
    },
  },
};

// Determine the correct paths based on whether we're in development or production
const isDevelopment = process.env.NODE_ENV !== "production";
const apiPaths = isDevelopment
  ? [
      path.join(__dirname, "../routes/*.ts"),
      path.join(__dirname, "../controllers/*.ts"),
    ]
  : [
      path.join(__dirname, "../routes/*.js"),
      path.join(__dirname, "../controllers/*.js"),
    ];

const options: swaggerJsdoc.Options = {
  definition: swaggerDefinition,
  apis: apiPaths,
};

// Generate swagger spec - if JSDoc parsing fails, we still have the base definition with paths
let swaggerSpec: swaggerJsdoc.SwaggerDefinition;
try {
  swaggerSpec = swaggerJsdoc(options);
} catch (error) {
  console.warn(
    "Warning: Could not parse JSDoc comments, using base definition",
    error
  );
  // Fallback to just the definition without JSDoc parsing
  swaggerSpec = swaggerDefinition as swaggerJsdoc.SwaggerDefinition;
}

export { swaggerSpec };
