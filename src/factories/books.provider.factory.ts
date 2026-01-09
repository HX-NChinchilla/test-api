import { IBooksProvider } from "../providers/interfaces/books.provider.interface";
import { BooksProvider } from "../providers/books.provider";

/**
 * Factory for creating BooksProvider instances
 * This abstracts the concrete implementation following DIP
 */
export class BooksProviderFactory {
  static create(): IBooksProvider {
    return new BooksProvider();
  }
}
