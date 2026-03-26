import { RateLimitError } from "./errors.js";

export interface RetryOptions {
  maxAttempts?: number;
  baseDelayMs?: number;
}

export interface RetryContext {
  attempt: number;
  maxAttempts: number;
}

const DEFAULT_MAX_ATTEMPTS = 3;
const DEFAULT_BASE_DELAY_MS = 250;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function clampDelay(ms: number): number {
  return Math.max(0, Math.min(ms, 5_000));
}

export async function withRetry<T>(
  operation: (context: RetryContext) => Promise<T>,
  shouldRetry: (error: unknown, context: RetryContext) => boolean,
  options: RetryOptions = {}
): Promise<T> {
  const maxAttempts = options.maxAttempts ?? DEFAULT_MAX_ATTEMPTS;
  const baseDelayMs = options.baseDelayMs ?? DEFAULT_BASE_DELAY_MS;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const context = { attempt, maxAttempts };

    try {
      return await operation(context);
    } catch (error) {
      if (!shouldRetry(error, context) || attempt >= maxAttempts) {
        throw error;
      }

      const retryAfterMs =
        error instanceof RateLimitError ? error.retryAfterMs : undefined;
      const fallbackDelayMs = baseDelayMs * 2 ** (attempt - 1);
      await delay(clampDelay(retryAfterMs ?? fallbackDelayMs));
    }
  }

  throw new Error("Retry loop exhausted unexpectedly");
}
