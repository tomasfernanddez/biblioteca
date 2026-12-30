import { Loan } from "@/loans/domain/entities/loan";
import {
  BorrowingChanges,
  LoanRepository,
} from "@/loans/domain/repositories/loan.repository";
import { LoanId } from "@/shared/domain/identifiers";

export class InMemoryLoanRepository implements LoanRepository {
  private readonly loans = new Map<LoanId, Loan>();
  async findLoanById(id: LoanId): Promise<Loan | null> {
    return this.loans.get(id) ?? null;
  }
  async saveBorrowing(changes: BorrowingChanges): Promise<void> {
    this.loans.set(changes.loan.id, changes.loan);
  }
}
