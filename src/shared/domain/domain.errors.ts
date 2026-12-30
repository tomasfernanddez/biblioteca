/**
 * This file contains custom error classes for domain-related errors.
 * These errors are used to represent specific conditions that occur within the domain layer of the application.
 */

export class DomainRuleViolation extends Error {
  override readonly name = "DomainRuleViolation";
}

export class ConflictError extends Error {
  override readonly name = "ConflictError";
}