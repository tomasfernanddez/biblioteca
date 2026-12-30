import { describe, expect, test } from "bun:test";
import { Book } from "@/books/domain/entities/book";
import { Member } from "@/members/domain/entities/member";
import { BookRepository } from "@/books/domain/repositories/book.repository";
import { MemberRepository } from "@/members/domain/repositories/member.repository";
import {
  BorrowingChanges,
  LoanRepository,
} from "@/loans/domain/repositories/loan.repository";
import {
  bookId,
  BookId,
  LoanId,
  loanId,
  memberId,
  MemberId,
} from "@/shared/domain/identifiers";
import { IdGenerator } from "@/shared/domain/id-generator";
import { BorrowBook } from "@/loans/application/uses-cases/borrow-book.use-case";
import { LocalDate } from "@/loans/domain/entities/value-objets/local-date";
import { Loan } from "@/loans/domain/entities/loan";
import { Clock } from "@/shared/domain/clock";

class BookRepositoryStub implements BookRepository {
  constructor(private readonly book: Book | null) {}
  async findBookById(_id: BookId): Promise<Book | null> {
    return this.book;
  }
  async findBookByTitle(_title: string): Promise<Book | null> {
    return this.book;
  }
  async saveBook(_book: Book): Promise<void> {}
}
class MemberRepositoryStub implements MemberRepository {
  constructor(private readonly member: Member | null) {}
  async findMemberById(_id: MemberId): Promise<Member | null> {
    return this.member;
  }
  async findMemberByName(_name: string): Promise<Member | null> {
    return this.member;
  }
  async saveMember(_member: Member): Promise<void> {}
}

class LoanRepositorySpy implements LoanRepository {
  savedChanges: BorrowingChanges | null = null;
  async findLoanById(_id: LoanId): Promise<Loan | null> {
    return null;
  }
  async saveBorrowing(changes: BorrowingChanges): Promise<void> {
    this.savedChanges = changes;
  }
}

class FixedClock implements Clock {
  constructor(private readonly date: LocalDate) {}
  today(): LocalDate {
    return this.date;
  }
}

const ids: IdGenerator = {
  nextLoanId: () => loanId("loan-42"),
  nextBookId: () => bookId("book-42"),
  nextMemberId: () => memberId("member-42"),
};

function createUseCase(input?: {
  availableCopies?: number;
  activeLoanCount?: number;
  suspended?: boolean;
}): {
  useCase: BorrowBook;
  loanRepository: LoanRepositorySpy;
} {
  const bookRepository = new BookRepositoryStub(
    Book.create(
      bookId("book-1"),
      "Domain-Driven Design",
      input?.availableCopies ?? 1,
    ),
  );
  const memberRepository = new MemberRepositoryStub(
    Member.create({
      id: memberId("member-1"),
      name: "Alice",
      membershipType: "standard",
      ...(input?.activeLoanCount === undefined
        ? {}
        : { activeLoanCount: input.activeLoanCount }),
      ...(input?.suspended === undefined ? {} : { suspended: input.suspended }),
    }),
  );
  const loanRepository = new LoanRepositorySpy();
  const useCase = new BorrowBook(
    loanRepository,
    memberRepository,
    bookRepository,
    new FixedClock(LocalDate.parse("2026-09-01")),
    ids,
  );

  return { useCase, loanRepository };
}

describe("BorrowBook", () => {
  test("persists the complete borrowing and returns its due date", async () => {
    const { useCase, loanRepository } = createUseCase();

    const result = await useCase.execute({
      bookId: "book-1",
      memberId: "member-1",
    });

    expect(result).toEqual({
      ok: true,
      loanId: "loan-42",
      dueDate: "2026-09-15",
    });
    expect(loanRepository.savedChanges?.book.availableCopies).toBe(0);
    expect(loanRepository.savedChanges?.member.activeLoanCount).toBe(1);
    expect(loanRepository.savedChanges?.loan.id).toBe(loanId("loan-42"));
  });

  test("does not persist when the member is suspended", async () => {
    const { useCase, loanRepository } = createUseCase({
      availableCopies: 1,
      suspended: true,
    });

    const result = await useCase.execute({
      bookId: "book-1",
      memberId: "member-1",
    });

    expect(result).toEqual({ ok: false, reason: "member_suspended" });
    expect(loanRepository.savedChanges).toBeNull();
  });

  test("does not persist when the book is unavailable", async () => {
    const { useCase, loanRepository } = createUseCase({ availableCopies: 0 });

    const result = await useCase.execute({
      bookId: "book-1",
      memberId: "member-1",
    });

    expect(result).toEqual({ ok: false, reason: "book_unavailable" });
    expect(loanRepository.savedChanges).toBeNull();
  });

  test("does not persist when the member reached the limit", async () => {
    const { useCase, loanRepository } = createUseCase({ activeLoanCount: 3 });

    const result = await useCase.execute({
      bookId: "book-1",
      memberId: "member-1",
    });

    expect(result).toEqual({ ok: false, reason: "loan_limit_reached" });
    expect(loanRepository.savedChanges).toBeNull();
  });
});
