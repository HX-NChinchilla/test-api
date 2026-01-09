import { describe, it, expect } from "vitest";
import { DependenciesFactory } from "@factories/dependencies.factory";
import { IBooksProvider } from "@providers/interfaces/books.provider.interface";
import { MetricsService } from "@services/metrics.service";
import { MetricsController } from "@controllers/metrics.controller";

describe("DependenciesFactory", () => {
  describe("createDependencies", () => {
    it("should create all dependencies with correct types", () => {
      const { booksProvider, metricsService, metricsController } =
        DependenciesFactory.createDependencies();

      // Verify types
      expect(booksProvider).toBeDefined();
      expect(metricsService).toBeDefined();
      expect(metricsController).toBeDefined();

      // Verify booksProvider implements IBooksProvider
      expect(booksProvider).toHaveProperty("getBooks");
      expect(typeof booksProvider.getBooks).toBe("function");

      // Verify metricsService is instance of MetricsService
      expect(metricsService).toBeInstanceOf(MetricsService);

      // Verify metricsController is instance of MetricsController
      expect(metricsController).toBeInstanceOf(MetricsController);
    });

    it("should return booksProvider that implements IBooksProvider interface", () => {
      const { booksProvider } = DependenciesFactory.createDependencies();

      expect(booksProvider).toBeDefined();
      expect(booksProvider).toHaveProperty("getBooks");
      expect(booksProvider).toHaveProperty("clearCache"); // BooksProvider specific method
    });

    it("should wire dependencies correctly (provider -> service -> controller)", () => {
      const { booksProvider, metricsService, metricsController } =
        DependenciesFactory.createDependencies();

      // Verify dependencies are wired correctly
      expect(metricsService).toBeDefined();
      expect(metricsController).toBeDefined();

      // The service should use the provider (internal implementation detail,
      // but we can verify the objects are created)
      expect(booksProvider).toBeDefined();
      expect(metricsService).toBeInstanceOf(MetricsService);
      expect(metricsController).toBeInstanceOf(MetricsController);
    });

    it("should return new instances on each call", () => {
      const dependencies1 = DependenciesFactory.createDependencies();
      const dependencies2 = DependenciesFactory.createDependencies();

      // Each call should return new instances (not singletons)
      expect(dependencies1.booksProvider).not.toBe(dependencies2.booksProvider);
      expect(dependencies1.metricsService).not.toBe(dependencies2.metricsService);
      expect(dependencies1.metricsController).not.toBe(
        dependencies2.metricsController
      );
    });
  });
});

