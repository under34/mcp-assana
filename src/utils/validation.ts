import { ZodType } from "zod";

import { ValidationError } from "./errors.js";

export function parseToolInput<T>(schema: ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);

  if (!result.success) {
    const issues = result.error.issues.map((issue) => {
      const path = issue.path.join(".") || "input";
      return `${path} ${issue.message}`;
    });

    throw new ValidationError(
      ["Tool input validation failed.", ...issues.map((issue) => `- ${issue}`)].join("\n")
    );
  }

  return result.data;
}
