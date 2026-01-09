import { describe, it, expect, vi, beforeEach } from "vitest";
import { BooksRepository } from "@repositories/books.repository";
import { IBooksProvider } from "@providers/interfaces/books.provider.interface";
import { Book } from "@models/book";

describe("BooksRepository", () => {
  const mockBooks: Book[] = [
    { id: "1", name: "Book 1", author: "Author 1", unitsSold: 100, price: 20 },
    { id: "2", name: "Book 2", author: "Author 2", unitsSold: 200, price: 15 },
  ];

  let mockBooksProvider: IBooksProvider;
  let repository: BooksRepository;

  beforeEach(() => {
    mockBooksProvider = {
      getBooks: vi.fn().mockResolvedValue(mockBooks),
    };
    repository = new BooksRepository(mockBooksProvider);
  });

  describe("getBooks", () => {
    it("should return an array of books from provider", async () => {
      const books = await repository.getBooks();
      expect(Array.isArray(books)).toBe(true);
      expect(books.length).toBe(2);
      expect(mockBooksProvider.getBooks).toHaveBeenCalled();
    });

    it("should return books with correct structure", async () => {
      const books = await repository.getBooks();
      books.forEach((book: Book) => {
        expect(book).toHaveProperty("id");
        expect(book).toHaveProperty("name");
        expect(book).toHaveProperty("author");
        expect(book).toHaveProperty("unitsSold");
        expect(book).toHaveProperty("price");
        expect(typeof book.unitsSold).toBe("number");
        expect(typeof book.price).toBe("number");
      });
    });

    it("should propagate errors from provider", async () => {
      const errorProvider: IBooksProvider = {
        getBooks: vi.fn().mockRejectedValue(new Error("Provider error")),
      };
      const errorRepository = new BooksRepository(errorProvider);

      await expect(errorRepository.getBooks()).rejects.toThrow(
        "Provider error"
      );
    });
  });
});
