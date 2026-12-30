import { LocalDate } from "@/loans/domain/entities/value-objets/local-date";

export interface Clock {
  today(): LocalDate;
}
