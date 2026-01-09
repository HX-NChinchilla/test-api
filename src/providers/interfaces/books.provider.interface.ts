import { Book } from "../../models/book";

export interface IBooksProvider {
  getBooks(): Promise<Book[]>;
}
