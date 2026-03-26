type LogLevel = "debug" | "info" | "warn" | "error";

type LogValue = Record<string, unknown>;

const REDACTED = "[REDACTED]";

function redactValue(value: unknown, key?: string): unknown {
  const loweredKey = key?.toLowerCase();

  if (loweredKey?.includes("token") || loweredKey?.includes("authorization")) {
    return REDACTED;
  }

  if (loweredKey?.includes("comment") || loweredKey?.includes("note")) {
    return typeof value === "string" ? `[REDACTED:${key}]` : REDACTED;
  }

  if (Array.isArray(value)) {
    return value.map((item) => redactValue(item));
  }

  if (value && typeof value === "object") {
    return redactObject(value as Record<string, unknown>);
  }

  return value;
}

function redactObject(input: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(input).map(([key, value]) => [key, redactValue(value, key)])
  );
}

function writeLog(level: LogLevel, message: string, context: LogValue = {}): void {
  const payload = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...redactObject(context)
  };

  const line = JSON.stringify(payload);

  if (level === "error" || level === "warn") {
    console.error(line);
    return;
  }

  console.log(line);
}

export const logger = {
  debug(message: string, context?: LogValue): void {
    writeLog("debug", message, context);
  },
  info(message: string, context?: LogValue): void {
    writeLog("info", message, context);
  },
  warn(message: string, context?: LogValue): void {
    writeLog("warn", message, context);
  },
  error(message: string, context?: LogValue): void {
    writeLog("error", message, context);
  }
};
