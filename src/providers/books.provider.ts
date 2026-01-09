import axios, { AxiosError, AxiosRequestConfig } from "axios";
import { Book } from "../models/book";
import { IBooksProvider } from "./interfaces/books.provider.interface";
import { ApiBookResponse } from "./dto/api-book.dto";

const API_URL = "https://6781684b85151f714b0aa5db.mockapi.io/api/v1/books";

interface CacheEntry {
  data: Book[];
  expiresAt: number;
}

interface BooksProviderConfig {
  cacheTtl?: number; // Time to live in milliseconds (default: 5 minutes)
  requestTimeout?: number; // Request timeout in milliseconds (default: 10 seconds)
  maxRetries?: number; // Maximum number of retry attempts (default: 3)
  retryDelay?: number; // Initial delay between retries in milliseconds (default: 1000ms)
  retryBackoff?: "exponential" | "linear"; // Retry backoff strategy (default: exponential)
  retryableStatusCodes?: number[]; // HTTP status codes that should trigger retry (default: [500, 502, 503, 504])
}

export class BooksProvider implements IBooksProvider {
  private cache: CacheEntry | null = null;
  private readonly cacheTtl: number;
  private readonly requestTimeout: number;
  private readonly maxRetries: number;
  private readonly retryDelay: number;
  private readonly retryBackoff: "exponential" | "linear";
  private readonly retryableStatusCodes: number[];

  constructor(config: BooksProviderConfig = {}) {
    this.cacheTtl = config.cacheTtl ?? 5 * 60 * 1000; // Default 5 minutes
    this.requestTimeout = config.requestTimeout ?? 10 * 1000; // Default 10 seconds
    this.maxRetries = config.maxRetries ?? 3; // Default 3 retries
    this.retryDelay = config.retryDelay ?? 1000; // Default 1 second
    this.retryBackoff = config.retryBackoff ?? "exponential";
    this.retryableStatusCodes = config.retryableStatusCodes ?? [
      500, 502, 503, 504,
    ]; // Default server errors
  }

  async getBooks(): Promise<Book[]> {
    // Check cache first
    if (this.isCacheValid()) {
      return this.cache!.data;
    }

    // Fetch from API with retry policy
    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      try {
        const axiosConfig: AxiosRequestConfig = {
          timeout: this.requestTimeout,
          headers: {
            "Content-Type": "application/json",
          },
        };

        const response = await axios.get<ApiBookResponse[]>(
          API_URL,
          axiosConfig
        );

        const books = this.mapApiResponseToBooks(response.data);

        // Update cache on successful fetch
        this.updateCache(books);

        return books;
      } catch (error) {
        lastError = error as Error;

        if (axios.isAxiosError(error)) {
          const axiosError = error as AxiosError;

          // If timeout error, try to return cached data if available
          if (axiosError.code === "ECONNABORTED") {
            if (this.cache) {
              console.warn("Request timeout, returning cached data");
              return this.cache.data;
            }
            // If no cache and it's the last attempt, throw error
            if (attempt === this.maxRetries) {
              throw new Error(
                `Failed to fetch books from API after ${
                  this.maxRetries + 1
                } attempts: ${axiosError.message}`
              );
            }
          }

          // Check if error is retryable
          const statusCode = axiosError.response?.status;
          const isRetryable = this.isRetryableError(axiosError, statusCode);

          if (!isRetryable || attempt === this.maxRetries) {
            // Don't retry for non-retryable errors or if max retries reached
            if (statusCode && this.retryableStatusCodes.includes(statusCode)) {
              throw new Error(
                `Failed to fetch books from API after ${
                  this.maxRetries + 1
                } attempts: HTTP ${statusCode} - ${axiosError.message}`
              );
            }
            throw new Error(
              `Failed to fetch books from API: ${axiosError.message}`
            );
          }

          // Calculate delay for next retry
          const delay = this.calculateRetryDelay(attempt);
          console.warn(
            `API request failed (attempt ${attempt + 1}/${
              this.maxRetries + 1
            }), retrying in ${delay}ms...`
          );

          // Wait before retrying
          await this.sleep(delay);
        } else {
          // For non-axios errors, only retry if not last attempt
          if (attempt === this.maxRetries) {
            throw new Error(`Unexpected error while fetching books: ${error}`);
          }

          const delay = this.calculateRetryDelay(attempt);
          console.warn(
            `Unexpected error (attempt ${attempt + 1}/${
              this.maxRetries + 1
            }), retrying in ${delay}ms...`
          );
          await this.sleep(delay);
        }
      }
    }

    // This should never be reached, but TypeScript needs it
    throw lastError || new Error("Failed to fetch books from API");
  }

  private isCacheValid(): boolean {
    if (!this.cache) {
      return false;
    }
    return Date.now() < this.cache.expiresAt;
  }

  private updateCache(books: Book[]): void {
    this.cache = {
      data: books,
      expiresAt: Date.now() + this.cacheTtl,
    };
  }

  clearCache(): void {
    this.cache = null;
  }

  private isRetryableError(error: AxiosError, statusCode?: number): boolean {
    // Network errors (timeout, connection refused, etc.) are retryable
    if (
      error.code === "ECONNABORTED" ||
      error.code === "ECONNREFUSED" ||
      !error.response
    ) {
      return true;
    }

    // Check if status code is in retryable list
    if (statusCode && this.retryableStatusCodes.includes(statusCode)) {
      return true;
    }

    // Client errors (4xx) are generally not retryable
    if (statusCode && statusCode >= 400 && statusCode < 500) {
      return false;
    }

    // Server errors (5xx) are retryable
    if (statusCode && statusCode >= 500) {
      return true;
    }

    return false;
  }

  private calculateRetryDelay(attempt: number): number {
    if (this.retryBackoff === "exponential") {
      return this.retryDelay * Math.pow(2, attempt);
    }
    // Linear backoff
    return this.retryDelay * (attempt + 1);
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private mapApiResponseToBooks(apiBooks: ApiBookResponse[]): Book[] {
    return apiBooks.map((apiBook) => ({
      id: String(apiBook.id),
      name: apiBook.name,
      author: apiBook.author,
      unitsSold: apiBook.units_sold,
      price: apiBook.price,
    }));
  }
}
