import type { BookRepository } from "@/books/domain/repositories/book.repository";
import type { MemberRepository } from "@/members/domain/repositories/member.repository";
import { Loan } from "@/loans/domain/entities/loan";
import {
  BorrowingChanges,
  LoanRepository,
} from "@/loans/domain/repositories/loan.repository";
import { LoanId } from "@/shared/domain/identifiers";

export class InMemoryLoanRepository implements LoanRepository {
  private readonly loans = new Map<LoanId, Loan>();
  constructor(private readonly books: BookRepository, private readonly members: MemberRepository) {}

  async findLoanById(id: LoanId): Promise<Loan | null> {
    return this.loans.get(id) ?? null;
  }
  async saveBorrowing(changes: BorrowingChanges): Promise<void> {
    await this.books.saveBook(changes.book);
    await this.members.saveMember(changes.member);
    this.loans.set(changes.loan.id, changes.loan);
  }
}
