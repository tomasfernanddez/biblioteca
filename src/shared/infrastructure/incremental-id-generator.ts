import { IdGenerator } from "../domain/id-generator";
import {
  memberId,
  bookId,
  loanId,
  type LoanId,
  type BookId,
  type MemberId,
} from "../domain/identifiers";

export class IncrementalIdGenerator implements IdGenerator {
  private currentLoanId = 0;
  private currentBookId = 0;
  private currentMemberId = 0;

  nextLoanId(): LoanId {
    this.currentLoanId++;
    return loanId(`loan-${this.currentLoanId}`);
  }
  nextBookId(): BookId {
    this.currentBookId++;
    return bookId(`book-${this.currentBookId}`);
  }
  nextMemberId(): MemberId {
    this.currentMemberId++;
    return memberId(`member-${this.currentMemberId}`);
  }
}
