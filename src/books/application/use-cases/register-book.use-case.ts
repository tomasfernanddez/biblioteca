import { Book } from "@/books/domain/entities/book";
import { BookRepository } from "@/books/domain/repositories/book.repository";
import { ConflictError } from "@/shared/domain/domain.errors";
import { IdGenerator } from "@/shared/domain/id-generator";

export type BookInput = Readonly<{
  title: string;
  availableCopies: number;
}>;

export class RegisterBookUseCase {
  constructor(
    private readonly ids: IdGenerator,
    private readonly repository: BookRepository,
  ) {}
  async execute({ title, availableCopies }: BookInput): Promise<Book> {
    const book = Book.create(this.ids.nextBookId(), title, availableCopies);
    const existingBook = await this.repository.findBookByTitle(title);
    if (existingBook) {
      throw new ConflictError("Book with this title already exists");
    }
    await this.repository.saveBook(book);

    return book;
  }
}