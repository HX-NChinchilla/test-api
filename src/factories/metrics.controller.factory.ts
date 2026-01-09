import { MetricsController } from "../controllers/metrics.controller";
import { MetricsService } from "../services/metrics.service";

/**
 * Factory for creating MetricsController instances
 * This abstracts the concrete implementation following DIP
 */
export class MetricsControllerFactory {
  static create(metricsService: MetricsService): MetricsController {
    return new MetricsController(metricsService);
  }
}

