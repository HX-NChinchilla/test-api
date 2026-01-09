import { describe, it, expect, vi, beforeEach } from "vitest";
import { Request, Response } from "express";
import { MetricsController } from "@controllers/metrics.controller";
import { MetricsService } from "@services/metrics.service";
import { Book } from "@models/book";
import type { MetricsResponse } from "../../../src/types/metrics";

describe("MetricsController", () => {
  const mockBooks: Book[] = [
    { id: "1", name: "Book 1", author: "Author 1", unitsSold: 100, price: 20 },
    { id: "2", name: "Book 2", author: "Author 2", unitsSold: 200, price: 15 },
    { id: "3", name: "Book 3", author: "Author 1", unitsSold: 300, price: 25 },
  ];

  const mockMetricsResponse: MetricsResponse = {
    mean_units_sold: 200,
    cheapest_book: mockBooks[1],
    books_written_by_author: [],
  };

  let controller: MetricsController;
  let mockMetricsService: MetricsService;
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let jsonMock: ReturnType<typeof vi.fn>;
  let statusMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    jsonMock = vi.fn();
    statusMock = vi.fn().mockReturnValue({ json: jsonMock });
    mockRes = {
      status: statusMock,
      json: jsonMock,
    } as unknown as Partial<Response>;
    mockReq = {
      query: {},
    };
    mockMetricsService = {
      calculateMetrics: vi.fn().mockResolvedValue(mockMetricsResponse),
    } as unknown as MetricsService;
    controller = new MetricsController(mockMetricsService);
    vi.clearAllMocks();
  });

  describe("get", () => {
    it("should return metrics with empty author query", async () => {
      await controller.get(mockReq as Request, mockRes as Response);

      expect(mockMetricsService.calculateMetrics).toHaveBeenCalledWith(
        undefined
      );
      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        mean_units_sold: 200,
        cheapest_book: mockBooks[1],
        books_written_by_author: [],
      } as MetricsResponse);
    });

    it("should return metrics with author query", async () => {
      mockReq.query = { author: "Author 1" };
      const authorMetricsResponse: MetricsResponse = {
        mean_units_sold: 200,
        cheapest_book: mockBooks[1],
        books_written_by_author: [mockBooks[0], mockBooks[2]],
      };
      mockMetricsService.calculateMetrics = vi
        .fn()
        .mockResolvedValue(authorMetricsResponse);

      await controller.get(mockReq as Request, mockRes as Response);

      expect(mockMetricsService.calculateMetrics).toHaveBeenCalledWith(
        "Author 1"
      );
      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        mean_units_sold: 200,
        cheapest_book: mockBooks[1],
        books_written_by_author: [mockBooks[0], mockBooks[2]],
      } as MetricsResponse);
    });

    it("should handle errors gracefully", async () => {
      const errorService = {
        calculateMetrics: vi.fn().mockRejectedValue(new Error("Service error")),
      } as unknown as MetricsService;
      const errorController = new MetricsController(errorService);

      await errorController.get(mockReq as Request, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(500);
      expect(jsonMock).toHaveBeenCalledWith({
        mean_units_sold: 0,
        cheapest_book: null,
        books_written_by_author: [],
      });
    });
  });
});
