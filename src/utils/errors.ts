export type AppErrorCode =
  | "CONFIGURATION_ERROR"
  | "VALIDATION_ERROR"
  | "RATE_LIMIT_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "API_ERROR"
  | "INTERNAL_ERROR";

export interface AppErrorOptions {
  code: AppErrorCode;
  message: string;
  details?: Record<string, unknown>;
  cause?: unknown;
}

export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly details?: Record<string, unknown>;
  override readonly cause?: unknown;

  constructor(options: AppErrorOptions) {
    super(options.message);
    this.name = "AppError";
    this.code = options.code;
    this.details = options.details;
    this.cause = options.cause;
  }
}

export class ConfigurationError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super({ code: "CONFIGURATION_ERROR", message, details });
    this.name = "ConfigurationError";
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super({ code: "VALIDATION_ERROR", message, details });
    this.name = "ValidationError";
  }
}

export class RateLimitError extends AppError {
  readonly retryAfterMs?: number;

  constructor(message: string, retryAfterMs?: number, details?: Record<string, unknown>) {
    super({
      code: "RATE_LIMIT_ERROR",
      message,
      details: { ...details, retryAfterMs }
    });
    this.name = "RateLimitError";
    this.retryAfterMs = retryAfterMs;
  }
}

export function toAppError(error: unknown, fallbackMessage = "Unexpected internal error"): AppError {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof Error) {
    return new AppError({
      code: "INTERNAL_ERROR",
      message: error.message || fallbackMessage,
      cause: error
    });
  }

  return new AppError({
    code: "INTERNAL_ERROR",
    message: fallbackMessage,
    details: { value: String(error) }
  });
}
