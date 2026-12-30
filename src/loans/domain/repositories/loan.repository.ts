import { Book } from "@/books/domain/entities/book";
import { Member } from "@/members/domain/entities/member";
import { Loan } from "../entities/loan";

export type BorrowingChanges = Readonly<{
  book: Book;
  member: Member;
  loan: Loan;
}>;

export interface LoanRepository {
  findLoanById(loanId: string): Promise<Loan | null>;
  saveBorrowing(changes: BorrowingChanges): Promise<void>;
}
