import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import axios, { AxiosError } from "axios";
import { BooksProvider } from "@providers/books.provider";
import { ApiBookResponse } from "@providers/dto/api-book.dto";
import { Book } from "@models/book";

vi.mock("axios");
const mockedAxios = vi.mocked(axios);

describe("BooksProvider", () => {
  const API_URL = "https://6781684b85151f714b0aa5db.mockapi.io/api/v1/books";
  const mockApiResponse: ApiBookResponse[] = [
    {
      id: 1,
      name: "The Fellowship of the Ring",
      author: "J.R.R. Tolkien",
      units_sold: 50000000,
      price: 20,
    },
    {
      id: 2,
      name: "The Two Towers",
      author: "J.R.R. Tolkien",
      units_sold: 30000000,
      price: 20,
    },
  ];

  let provider: BooksProvider;

  beforeEach(() => {
    provider = new BooksProvider();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("getBooks", () => {
    it("should fetch books from API and map them correctly", async () => {
      mockedAxios.get.mockResolvedValue({ data: mockApiResponse });

      const books = await provider.getBooks();

      expect(mockedAxios.get).toHaveBeenCalledWith(API_URL, {
        timeout: 10000,
        headers: {
          "Content-Type": "application/json",
        },
      });
      expect(books).toHaveLength(2);
      expect(books[0]).toEqual({
        id: "1",
        name: "The Fellowship of the Ring",
        author: "J.R.R. Tolkien",
        unitsSold: 50000000,
        price: 20,
      } as Book);
      expect(books[1]).toEqual({
        id: "2",
        name: "The Two Towers",
        author: "J.R.R. Tolkien",
        unitsSold: 30000000,
        price: 20,
      } as Book);
    });

    it("should use custom timeout configuration", async () => {
      const customProvider = new BooksProvider({ requestTimeout: 5000 });
      mockedAxios.get.mockResolvedValue({ data: mockApiResponse });

      await customProvider.getBooks();

      expect(mockedAxios.get).toHaveBeenCalledWith(
        API_URL,
        expect.objectContaining({
          timeout: 5000,
        })
      );
    });

    it("should convert id from number to string", async () => {
      mockedAxios.get.mockResolvedValue({ data: mockApiResponse });

      const books = await provider.getBooks();

      expect(typeof books[0].id).toBe("string");
      expect(books[0].id).toBe("1");
    });

    it("should map units_sold to unitsSold", async () => {
      mockedAxios.get.mockResolvedValue({ data: mockApiResponse });

      const books = await provider.getBooks();

      expect(books[0].unitsSold).toBe(50000000);
      expect(books[0]).not.toHaveProperty("units_sold");
    });

    it("should handle API errors", async () => {
      const noRetryProvider = new BooksProvider({ maxRetries: 0 });
      const errorMessage = "Network Error";
      const axiosError = new Error(errorMessage) as AxiosError;
      mockedAxios.get.mockRejectedValue(axiosError);
      vi.spyOn(axios, "isAxiosError").mockReturnValue(true);

      await expect(noRetryProvider.getBooks()).rejects.toThrow(
        `Failed to fetch books from API: ${errorMessage}`
      );
    });

    it("should handle unexpected errors", async () => {
      const noRetryProvider = new BooksProvider({ maxRetries: 0 });
      const error = new Error("Unexpected error");
      mockedAxios.get.mockRejectedValue(error);
      vi.spyOn(axios, "isAxiosError").mockReturnValue(false);

      await expect(noRetryProvider.getBooks()).rejects.toThrow(
        `Unexpected error while fetching books: ${error}`
      );
    });

    it("should cache books and return from cache on subsequent calls", async () => {
      mockedAxios.get.mockResolvedValue({ data: mockApiResponse });

      const firstCall = await provider.getBooks();
      const secondCall = await provider.getBooks();

      // Should only call API once
      expect(mockedAxios.get).toHaveBeenCalledTimes(1);
      expect(firstCall).toEqual(secondCall);
      expect(secondCall).toHaveLength(2);
    });

    it("should fetch from API when cache expires", async () => {
      const shortCacheProvider = new BooksProvider({ cacheTtl: 100 }); // 100ms cache
      mockedAxios.get.mockResolvedValue({ data: mockApiResponse });

      await shortCacheProvider.getBooks();

      // Wait for cache to expire
      await new Promise((resolve) => setTimeout(resolve, 150));

      await shortCacheProvider.getBooks();

      // Should call API twice
      expect(mockedAxios.get).toHaveBeenCalledTimes(2);
    });

    it("should return cached data on timeout if cache is available", async () => {
      // First call to populate cache
      mockedAxios.get.mockResolvedValue({ data: mockApiResponse });
      await provider.getBooks();

      // Second call that times out
      const timeoutError = new Error(
        "timeout of 10000ms exceeded"
      ) as AxiosError;
      timeoutError.code = "ECONNABORTED";
      timeoutError.config = {} as any;
      mockedAxios.get.mockRejectedValue(timeoutError);
      vi.spyOn(axios, "isAxiosError").mockReturnValue(true);

      const books = await provider.getBooks();

      // Should return cached data
      expect(books).toHaveLength(2);
      expect(books[0]).toEqual({
        id: "1",
        name: "The Fellowship of the Ring",
        author: "J.R.R. Tolkien",
        unitsSold: 50000000,
        price: 20,
      } as Book);
    });

    it("should throw error on timeout when no cache is available", async () => {
      const noRetryProvider = new BooksProvider({ maxRetries: 0 });
      const timeoutError = new Error(
        "timeout of 10000ms exceeded"
      ) as AxiosError;
      timeoutError.code = "ECONNABORTED";
      timeoutError.config = {} as any;
      mockedAxios.get.mockRejectedValue(timeoutError);
      vi.spyOn(axios, "isAxiosError").mockReturnValue(true);

      await expect(noRetryProvider.getBooks()).rejects.toThrow(
        "Failed to fetch books from API after 1 attempts: timeout of 10000ms exceeded"
      );
    });

    it("should clear cache", async () => {
      mockedAxios.get.mockResolvedValue({ data: mockApiResponse });

      await provider.getBooks();
      provider.clearCache();

      // Next call should fetch from API again
      await provider.getBooks();

      expect(mockedAxios.get).toHaveBeenCalledTimes(2);
    });

    it("should retry on server error (500) and succeed", async () => {
      const retryProvider = new BooksProvider({
        maxRetries: 2,
        retryDelay: 10,
      });
      mockedAxios.get
        .mockRejectedValueOnce({
          response: { status: 500 },
          message: "Internal Server Error",
          code: "ERR_BAD_RESPONSE",
        } as AxiosError)
        .mockRejectedValueOnce({
          response: { status: 503 },
          message: "Service Unavailable",
          code: "ERR_BAD_RESPONSE",
        } as AxiosError)
        .mockResolvedValueOnce({ data: mockApiResponse });

      vi.spyOn(axios, "isAxiosError").mockReturnValue(true);

      const books = await retryProvider.getBooks();

      expect(mockedAxios.get).toHaveBeenCalledTimes(3);
      expect(books).toHaveLength(2);
    });

    it("should retry with exponential backoff", async () => {
      const retryProvider = new BooksProvider({
        maxRetries: 1,
        retryDelay: 10,
        retryBackoff: "exponential",
      });
      mockedAxios.get
        .mockRejectedValueOnce({
          response: { status: 500 },
          message: "Internal Server Error",
          code: "ERR_BAD_RESPONSE",
        } as AxiosError)
        .mockResolvedValueOnce({ data: mockApiResponse });

      vi.spyOn(axios, "isAxiosError").mockReturnValue(true);

      const books = await retryProvider.getBooks();

      expect(mockedAxios.get).toHaveBeenCalledTimes(2);
      expect(books).toHaveLength(2);
    });

    it("should retry with linear backoff", async () => {
      const retryProvider = new BooksProvider({
        maxRetries: 1,
        retryDelay: 10,
        retryBackoff: "linear",
      });
      mockedAxios.get
        .mockRejectedValueOnce({
          response: { status: 500 },
          message: "Internal Server Error",
          code: "ERR_BAD_RESPONSE",
        } as AxiosError)
        .mockResolvedValueOnce({ data: mockApiResponse });

      vi.spyOn(axios, "isAxiosError").mockReturnValue(true);

      const books = await retryProvider.getBooks();

      expect(mockedAxios.get).toHaveBeenCalledTimes(2);
      expect(books).toHaveLength(2);
    });

    it("should not retry on client errors (4xx)", async () => {
      const error = {
        response: { status: 404 },
        message: "Not Found",
        code: "ERR_BAD_RESPONSE",
      } as AxiosError;
      mockedAxios.get.mockRejectedValue(error);
      vi.spyOn(axios, "isAxiosError").mockReturnValue(true);

      await expect(provider.getBooks()).rejects.toThrow(
        "Failed to fetch books from API: Not Found"
      );

      expect(mockedAxios.get).toHaveBeenCalledTimes(1);
    });

    it("should retry on network errors", async () => {
      const retryProvider = new BooksProvider({
        maxRetries: 1,
        retryDelay: 10,
      });
      mockedAxios.get
        .mockRejectedValueOnce({
          code: "ECONNREFUSED",
          message: "Connection refused",
        } as AxiosError)
        .mockResolvedValueOnce({ data: mockApiResponse });

      vi.spyOn(axios, "isAxiosError").mockReturnValue(true);

      const books = await retryProvider.getBooks();

      expect(mockedAxios.get).toHaveBeenCalledTimes(2);
      expect(books).toHaveLength(2);
    });

    it("should throw error after max retries exceeded", async () => {
      const retryProvider = new BooksProvider({
        maxRetries: 2,
        retryDelay: 10,
      });
      const error = {
        response: { status: 500 },
        message: "Internal Server Error",
        code: "ERR_BAD_RESPONSE",
      } as AxiosError;
      mockedAxios.get.mockRejectedValue(error);
      vi.spyOn(axios, "isAxiosError").mockReturnValue(true);

      await expect(retryProvider.getBooks()).rejects.toThrow(
        "Failed to fetch books from API after 3 attempts: HTTP 500 - Internal Server Error"
      );

      expect(mockedAxios.get).toHaveBeenCalledTimes(3);
    });

    it("should use custom retryable status codes", async () => {
      const retryProvider = new BooksProvider({
        maxRetries: 1,
        retryDelay: 10,
        retryableStatusCodes: [429, 503],
      });
      mockedAxios.get
        .mockRejectedValueOnce({
          response: { status: 429 },
          message: "Too Many Requests",
          code: "ERR_BAD_RESPONSE",
        } as AxiosError)
        .mockResolvedValueOnce({ data: mockApiResponse });

      vi.spyOn(axios, "isAxiosError").mockReturnValue(true);

      const books = await retryProvider.getBooks();

      expect(mockedAxios.get).toHaveBeenCalledTimes(2);
      expect(books).toHaveLength(2);
    });
  });
});
