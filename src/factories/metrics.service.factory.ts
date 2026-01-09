import { MetricsService } from "../services/metrics.service";
import { IBooksProvider } from "../providers/interfaces/books.provider.interface";

/**
 * Factory for creating MetricsService instances
 * This abstracts the concrete implementation following DIP
 */
export class MetricsServiceFactory {
  static create(booksProvider: IBooksProvider): MetricsService {
    return new MetricsService(booksProvider);
  }
}

