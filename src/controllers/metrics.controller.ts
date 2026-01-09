import { Request, Response } from "express";
import { MetricsService } from "../services/metrics.service";
import { GetMetricsQuery, MetricsResponse } from "../types/metrics";

export class MetricsController {
  private metricsService: MetricsService;

  constructor(metricsService: MetricsService) {
    this.metricsService = metricsService;
  }

  async get(
    req: Request<{}, MetricsResponse, {}, GetMetricsQuery>,
    res: Response<MetricsResponse>
  ): Promise<void> {
    try {
      const { author } = req.query;
      const metrics = await this.metricsService.calculateMetrics(author);

      res.status(200).json(metrics);
    } catch (error) {
      console.error("Error calculating metrics:", error);
      res.status(500).json({
        mean_units_sold: 0,
        cheapest_book: null,
        books_written_by_author: [],
      });
    }
  }
}
