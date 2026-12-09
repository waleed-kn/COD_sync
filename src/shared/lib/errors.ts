export class AppError extends Error {
  public readonly fieldErrors?: Record<string, string[]>;

  constructor(message: string, fieldErrors?: Record<string, string[]>) {
    super(message);
    this.name = new.target.name;
    this.fieldErrors = fieldErrors;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class ValidationError extends AppError {}

export class NotFoundError extends AppError {}

export class ConflictError extends AppError {}

export class QuotaExceededError extends AppError {}

export class ExternalServiceError extends AppError {}
