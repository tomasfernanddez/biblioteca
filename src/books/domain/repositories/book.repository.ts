import { BookId } from "@/shared/domain/identifiers";
import type { Book } from "../entities/book";

export interface BookRepository {
  findBookById(id: BookId): Promise<Book | null>;
  findBookByTitle(title: string): Promise<Book | null>;
  saveBook(book: Book): Promise<void>;
}