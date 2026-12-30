import { expect, test } from "bun:test";
import { Book } from "@/books/domain/entities/book";
import { InMemoryBookRepository } from "@/books/infrastructure/repositories/in-memory.book-repository";
import { BorrowBook } from "@/loans/application/uses-cases/borrow-book.use-case";
import { LocalDate } from "@/loans/domain/entities/value-objets/local-date";
import { InMemoryLoanRepository } from "@/loans/infrastructure/repositorioes/in-memory.loan-repository";
import { borrowBookHandler } from "@/loans/presentation/borrow-book.handler";
import { Member } from "@/members/domain/entities/member";
import { InMemoryMemberRepository } from "@/members/infrastructure/repositories/in-memory.member-repository";
import { bookId, memberId, loanId } from "@/shared/domain/identifiers";
import { IncrementalIdGenerator } from "@/shared/infrastructure/incremental-id-generator";

const input = { bookId: "book-demo", memberId: "member-demo" };
const request = (body = JSON.stringify(input)) => new Request("http://localhost/loans", { method: "POST", body });

test("borrowing the last copy persists all changes before the next request", async () => {
  const books = new InMemoryBookRepository();
  const members = new InMemoryMemberRepository();
  const loans = new InMemoryLoanRepository(books, members);
  const book = Book.create(bookId(input.bookId), "Demo", 1);
  const member = Member.create({ id: memberId(input.memberId), name: "Demo", membershipType: "standard" });
  await books.saveBook(book);
  await members.saveMember(member);
  const borrow = new BorrowBook(loans, members, books, { today: () => LocalDate.parse("2025-01-01") }, new IncrementalIdGenerator());
  const first = await borrowBookHandler(request(), borrow);
  expect(first.status).toBe(201);
  expect(await first.json()).toEqual({ loanId: "loan-1", dueDate: "2025-01-15" });
  expect(await loans.findLoanById(loanId("loan-1"))).not.toBeNull();
  expect((await books.findBookById(book.id))?.availableCopies).toBe(0);
  expect((await members.findMemberById(member.id))?.activeLoanCount).toBe(1);
  const second = await borrowBookHandler(request(), borrow);
  expect(second.status).toBe(409);
  expect(await second.json()).toEqual({ reason: "book_unavailable" });
  expect(await loans.findLoanById(loanId("loan-2"))).toBeNull();
  expect((await members.findMemberById(member.id))?.activeLoanCount).toBe(1);
});

for (const body of ["{", "null", "[]", "{}", '{"bookId":1,"memberId":"m"}', '{"bookId":"b","memberId":" "}']) {
  test(`invalid request: ${body}`, async () => {
    const response = await borrowBookHandler(request(body), { execute: async () => { throw Error("unexpected call"); } });
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ reason: "invalid_request" });
  });
}

for (const [reason, status] of [["book_not_found",404],["member_not_found",404],["member_suspended",403],["book_unavailable",409],["loan_limit_reached",409]] as const) {
  test(`maps ${reason} to ${status}`, async () => {
    const response = await borrowBookHandler(request(), { execute: async (received) => {
      expect(received).toEqual(input);
      return { ok: false, reason };
    } });
    expect(response.status).toBe(status);
    expect(await response.json()).toEqual({ reason });
  });
}
