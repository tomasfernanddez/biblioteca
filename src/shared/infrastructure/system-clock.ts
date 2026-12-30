import { LocalDate } from "@/loans/domain/entities/value-objets/local-date";
import type { Clock } from "@/shared/domain/clock";

export class SystemClock implements Clock {
  today(): LocalDate {
    return LocalDate.fromDate(new Date());
  }
}
