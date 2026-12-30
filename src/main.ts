import { Book } from "@/books/domain/entities/book";
import { InMemoryBookRepository } from "@/books/infrastructure/repositories/in-memory.book-repository";
import { BorrowBook } from "@/loans/application/uses-cases/borrow-book.use-case";
import { InMemoryLoanRepository } from "@/loans/infrastructure/repositorioes/in-memory.loan-repository";
import { borrowBookHandler } from "@/loans/presentation/borrow-book.handler";
import { Member } from "@/members/domain/entities/member";
import { InMemoryMemberRepository } from "@/members/infrastructure/repositories/in-memory.member-repository";
import { bookId, memberId } from "@/shared/domain/identifiers";
import { IncrementalIdGenerator } from "@/shared/infrastructure/incremental-id-generator";
import { SystemClock } from "@/shared/infrastructure/system-clock";

const books = new InMemoryBookRepository();
const members = new InMemoryMemberRepository();
const loans = new InMemoryLoanRepository(books, members);
const borrow = new BorrowBook(loans, members, books, new SystemClock(), new IncrementalIdGenerator());

if (Bun.env.SEED_DEMO === "1") {
  await books.saveBook(Book.create(bookId("book-demo"), "Libro de prueba", 1));
  await members.saveMember(Member.create({
    id: memberId("member-demo"), name: "Socio de prueba", membershipType: "standard",
  }));
}

Bun.serve({
  port: 3000,
  routes: { "/loans": { POST: (request) => borrowBookHandler(request, borrow) } },
});
