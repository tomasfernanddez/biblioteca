import { BookId, LoanId, MemberId } from "./identifiers";

export interface IdGenerator {
  nextLoanId(): LoanId;
  nextBookId(): BookId;
  nextMemberId(): MemberId;
}