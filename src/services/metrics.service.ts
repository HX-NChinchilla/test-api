import { Book } from "../models/book";
import { MetricsResponse } from "../types/metrics";
import { IBooksProvider } from "../providers/interfaces/books.provider.interface";

export class MetricsService {
  private readonly booksProvider: IBooksProvider;

  constructor(booksProvider: IBooksProvider) {
    if (!booksProvider) {
      throw new Error("BooksProvider is required");
    }
    this.booksProvider = booksProvider;
  }

  calculateMeanUnitsSold(books: Book[]): number {
    if (!books || books.length === 0) {
      return 0;
    }
    const totalUnitsSold = books.reduce((sum, book) => sum + (book.unitsSold || 0), 0);
    return totalUnitsSold / books.length;
  }

  findCheapestBook(books: Book[]): Book | null {
    if (!books || books.length === 0) {
      return null;
    }
    return books.reduce((cheapest, book) => {
      if (!book.price || !cheapest.price) {
        return cheapest;
      }
      return book.price < cheapest.price ? book : cheapest;
    }, books[0]);
  }

  filterBooksByAuthor(books: Book[], author: string): Book[] {
    if (!books || !author) {
      return [];
    }
    const normalizedAuthor = author.toLowerCase().trim();
    return books.filter(
      (book) => book.author?.toLowerCase().trim() === normalizedAuthor
    );
  }

  async calculateMetrics(author?: string): Promise<MetricsResponse> {
    try {
      const books = await this.booksProvider.getBooks();

      if (!Array.isArray(books)) {
        throw new Error("BooksProvider returned invalid data format");
      }

      const meanUnitsSold = this.calculateMeanUnitsSold(books);
      const cheapestBook = this.findCheapestBook(books);
      const booksWrittenByAuthor = author
        ? this.filterBooksByAuthor(books, author)
        : [];

      return {
        mean_units_sold: meanUnitsSold,
        cheapest_book: cheapestBook,
        books_written_by_author: booksWrittenByAuthor,
      };
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to calculate metrics: ${error.message}`);
      }
      throw new Error("Failed to calculate metrics: Unknown error");
    }
  }
}
