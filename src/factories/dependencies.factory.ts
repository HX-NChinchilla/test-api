import { IBooksProvider } from "../providers/interfaces/books.provider.interface";
import { MetricsService } from "../services/metrics.service";
import { MetricsController } from "../controllers/metrics.controller";
import { BooksProviderFactory } from "./books.provider.factory";
import { MetricsServiceFactory } from "./metrics.service.factory";
import { MetricsControllerFactory } from "./metrics.controller.factory";

/**
 * Centralized factory for creating all application dependencies
 * This follows Dependency Inversion Principle by abstracting concrete implementations
 */
export class DependenciesFactory {
  /**
   * Creates and wires all dependencies following the dependency graph
   * Provider -> Service -> Controller
   */
  static createDependencies(): {
    booksProvider: IBooksProvider;
    metricsService: MetricsService;
    metricsController: MetricsController;
  } {
    const booksProvider = BooksProviderFactory.create();
    const metricsService = MetricsServiceFactory.create(booksProvider);
    const metricsController = MetricsControllerFactory.create(metricsService);

    return {
      booksProvider,
      metricsService,
      metricsController,
    };
  }
}
