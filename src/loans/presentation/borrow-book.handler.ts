import type { BorrowBookUseCase } from "@/loans/application/uses-cases/borrow-book.use-case";

const failureStatus = {
  book_not_found: 404,
  member_not_found: 404,
  member_suspended: 403,
  book_unavailable: 409,
  loan_limit_reached: 409,
};

export async function borrowBookHandler(request: Request, borrow: BorrowBookUseCase): Promise<Response> {
  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || !("bookId" in body) || !("memberId" in body) ||
      typeof body.bookId !== "string" || !body.bookId.trim() ||
      typeof body.memberId !== "string" || !body.memberId.trim()) {
    return Response.json({ reason: "invalid_request" }, { status: 400 });
  }

  const result = await borrow.execute({ bookId: body.bookId, memberId: body.memberId });
  if (!result.ok) {
    return Response.json({ reason: result.reason }, { status: failureStatus[result.reason] });
  }
  return Response.json({ loanId: result.loanId, dueDate: result.dueDate }, { status: 201 });
}
