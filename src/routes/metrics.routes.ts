import { Router } from "express";
import { MetricsController } from "../controllers/metrics.controller";

/**
 * @swagger
 * /:
 *   get:
 *     summary: Get book metrics
 *     description: Calculate and return metrics about books including mean units sold, cheapest book, and optionally filter books by author
 *     tags: [Metrics]
 *     parameters:
 *       - in: query
 *         name: author
 *         schema:
 *           type: string
 *         description: Filter books by author name (case-insensitive)
 *         example: J.R.R. Tolkien
 *         required: false
 *     responses:
 *       200:
 *         description: Successful response with book metrics
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MetricsResponse'
 *             example:
 *               mean_units_sold: 59333333.333333336
 *               cheapest_book:
 *                 id: "5"
 *                 name: "A Wizard of Earthsea"
 *                 author: "Ursula K. Le Guin"
 *                 unitsSold: 1000000
 *                 price: 10
 *               books_written_by_author:
 *                 - id: "1"
 *                   name: "The Fellowship of the Ring"
 *                   author: "J.R.R. Tolkien"
 *                   unitsSold: 50000000
 *                   price: 20
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
export const createMetricsRoutes = (
  metricsController: MetricsController
): Router => {
  const router = Router();

  router.get("/", (req, res) => metricsController.get(req, res));

  return router;
};
