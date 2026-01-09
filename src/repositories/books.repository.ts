import { IBooksRepository } from "./interfaces/books.repository.interface";
import { Book } from "../models/book";
import { IBooksProvider } from "../providers/interfaces/books.provider.interface";

export class BooksRepository implements IBooksRepository {
  private booksProvider: IBooksProvider;

  constructor(booksProvider: IBooksProvider) {
    this.booksProvider = booksProvider;
  }

  async getBooks(): Promise<Book[]> {
    return await this.booksProvider.getBooks();
  }
}
