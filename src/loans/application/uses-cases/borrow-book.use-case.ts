import { BookRepository } from "@/books/domain/repositories/book.repository";
import { Loan } from "@/loans/domain/entities/loan";
import { LoanPeriod } from "@/loans/domain/entities/value-objets/loan-period";
import { LoanRepository } from "@/loans/domain/repositories/loan.repository";
import { MemberRepository } from "@/members/domain/repositories/member.repository";
import { Clock } from "@/shared/domain/clock";
import { IdGenerator } from "@/shared/domain/id-generator";
import { bookId, memberId } from "@/shared/domain/identifiers";

export type BorrowBookInput = Readonly<{
  bookId: string;
  memberId: string;
}>;

export type BorrowBookResult =
  | {
      readonly ok: true;
      readonly loanId: string;
      readonly dueDate: string;
    }
  | {
      readonly ok: false;
      readonly reason:
        | "book_not_found"
        | "member_not_found"
        | "book_unavailable"
        | "member_suspended"
        | "loan_limit_reached";
    };

export interface BorrowBookUseCase {
  execute(input: BorrowBookInput): Promise<BorrowBookResult>;
}

export class BorrowBook implements BorrowBookUseCase {
  constructor(
    private readonly loanRepository: LoanRepository,
    private readonly memberRepository: MemberRepository,
    private readonly bookRepository: BookRepository,
    private readonly clock: Clock,
    private readonly ids: IdGenerator,
  ) {}

  async execute(input: BorrowBookInput): Promise<BorrowBookResult> {
    const book = await this.bookRepository.findBookById(bookId(input.bookId));

    if (!book) {
      return { ok: false, reason: "book_not_found" };
    }

    const member = await this.memberRepository.findMemberById(
      memberId(input.memberId),
    );

    if (!member) {
      return { ok: false, reason: "member_not_found" };
    }

    const borrowedBook = book.borrowCopy();

    if (!borrowedBook.ok) {
      return borrowedBook;
    }

    const borrowingMember = member.registerLoan();

    if (!borrowingMember.ok) {
      return borrowingMember;
    }

    const period = LoanPeriod.forMembership(
      this.clock.today(),
      member.membershipType,
    );
    const loan = Loan.create({
      id: this.ids.nextLoanId(),
      bookId: book.id,
      memberId: member.id,
      period,
    });

    await this.loanRepository.saveBorrowing({
      book: borrowedBook.book,
      member: borrowingMember.member,
      loan,
    });

    return {
      ok: true,
      loanId: loan.id,
      dueDate: period.dueOn.toString(),
    };
  }
}
