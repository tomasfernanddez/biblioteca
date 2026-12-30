import { Book } from "@/books/domain/entities/book";
import { BookRepository } from "@/books/domain/repositories/book.repository";
import { BookId } from "@/shared/domain/identifiers";

export class InMemoryBookRepository implements BookRepository {
  private readonly books = new Map<BookId, Book>();

  async findBookById(id: BookId): Promise<Book | null> {
    const book = this.books.get(id) ?? null;
    return book;
  }
  async findBookByTitle(title: string): Promise<Book | null> {
    for (const book of this.books.values()) {
      if (book.title === title) {
        return book;
      }
    }
    return null;
  }
  async saveBook(book: Book): Promise<void> {
    this.books.set(book.id, book);
  }
}