import { describe, it, expect, vi, beforeEach } from "vitest";
import { MetricsService } from "@services/metrics.service";
import { IBooksProvider } from "@providers/interfaces/books.provider.interface";
import { Book } from "@models/book";
import type { MetricsResponse } from "../../../src/types/metrics";

describe("MetricsService", () => {
  const mockBooks: Book[] = [
    { id: "1", name: "Book 1", author: "Author 1", unitsSold: 100, price: 20 },
    { id: "2", name: "Book 2", author: "Author 2", unitsSold: 200, price: 15 },
    { id: "3", name: "Book 3", author: "Author 1", unitsSold: 300, price: 25 },
  ];

  let mockBooksProvider: IBooksProvider;
  let service: MetricsService;

  beforeEach(() => {
    mockBooksProvider = {
      getBooks: vi.fn().mockResolvedValue(mockBooks),
    };
    service = new MetricsService(mockBooksProvider);
    vi.clearAllMocks();
  });

  describe("calculateMeanUnitsSold", () => {
    it("should calculate the mean of units sold correctly", () => {
      const result = service.calculateMeanUnitsSold(mockBooks);
      expect(result).toBe(200);
    });

    it("should return 0 for empty array", () => {
      const result = service.calculateMeanUnitsSold([]);
      expect(result).toBe(0);
    });
  });

  describe("findCheapestBook", () => {
    it("should find the cheapest book", () => {
      const result = service.findCheapestBook(mockBooks);
      expect(result).toEqual(mockBooks[1]); // Book 2 has price 15
    });

    it("should return null for empty array", () => {
      const result = service.findCheapestBook([]);
      expect(result).toBeNull();
    });

    it("should return the single book for array with one book", () => {
      const singleBook: Book[] = [mockBooks[0]];
      const result = service.findCheapestBook(singleBook);
      expect(result).toEqual(mockBooks[0]);
    });
  });

  describe("filterBooksByAuthor", () => {
    it("should filter books by author (case insensitive)", () => {
      const result = service.filterBooksByAuthor(mockBooks, "author 1");
      expect(result).toHaveLength(2);
      expect(result).toEqual([mockBooks[0], mockBooks[2]]);
    });

    it("should return empty array when no books match", () => {
      const result = service.filterBooksByAuthor(mockBooks, "Unknown Author");
      expect(result).toHaveLength(0);
    });

    it("should handle case sensitivity", () => {
      const result = service.filterBooksByAuthor(mockBooks, "AUTHOR 1");
      expect(result).toHaveLength(2);
    });
  });

  describe("calculateMetrics", () => {
    it("should calculate all metrics without author filter", async () => {
      const result = await service.calculateMetrics();

      expect(mockBooksProvider.getBooks).toHaveBeenCalled();
      expect(result).toEqual({
        mean_units_sold: 200,
        cheapest_book: mockBooks[1],
        books_written_by_author: [],
      } as MetricsResponse);
    });

    it("should calculate all metrics with author filter", async () => {
      const result = await service.calculateMetrics("Author 1");

      expect(mockBooksProvider.getBooks).toHaveBeenCalled();
      expect(result).toEqual({
        mean_units_sold: 200,
        cheapest_book: mockBooks[1],
        books_written_by_author: [mockBooks[0], mockBooks[2]],
      } as MetricsResponse);
    });

    it("should handle empty books array", async () => {
      const emptyProvider: IBooksProvider = {
        getBooks: vi.fn().mockResolvedValue([]),
      };
      const emptyService = new MetricsService(emptyProvider);

      const result = await emptyService.calculateMetrics();

      expect(result).toEqual({
        mean_units_sold: 0,
        cheapest_book: null,
        books_written_by_author: [],
      } as MetricsResponse);
    });

    it("should handle provider errors", async () => {
      const errorProvider: IBooksProvider = {
        getBooks: vi.fn().mockRejectedValue(new Error("API Error")),
      };
      const errorService = new MetricsService(errorProvider);

      await expect(errorService.calculateMetrics()).rejects.toThrow(
        "Failed to calculate metrics: API Error"
      );
    });

    it("should throw error when booksProvider is null", () => {
      expect(() => {
        new MetricsService(null as unknown as IBooksProvider);
      }).toThrow("BooksProvider is required");
    });
  });
});
