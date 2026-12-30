import { BookId, LoanId, MemberId } from "@/shared/domain/identifiers";
import { LoanPeriod } from "./value-objets/loan-period";

export class Loan {
  private constructor(
    readonly id: LoanId,
    readonly bookId: BookId,
    readonly memberId: MemberId,
    readonly period: LoanPeriod,
  ) {
    Object.freeze(this);
  }

  static create(input: {
    id: LoanId;
    bookId: BookId;
    memberId: MemberId;
    period: LoanPeriod;
  }): Loan {
    return new Loan(input.id, input.bookId, input.memberId, input.period);
  }
}
