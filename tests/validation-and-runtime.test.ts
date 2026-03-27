import assert from "node:assert/strict";
import test from "node:test";

import { ListProjectsInputSchema } from "../src/schemas/listProjects.js";
import { SearchTasksInputSchema } from "../src/schemas/searchTasks.js";
import { UpdateTaskInputSchema } from "../src/schemas/updateTask.js";
import { RateLimitError } from "../src/utils/errors.js";
import { logger } from "../src/utils/logger.js";
import { withRetry } from "../src/utils/retry.js";
import { parseToolInput } from "../src/utils/validation.js";

test("parseToolInput converts schema failures into ValidationError messages", () => {
  assert.throws(
    () => parseToolInput(ListProjectsInputSchema, { workspace_gid: "abc" }),
    (error: unknown) => {
      assert.ok(error instanceof Error);
      assert.match(error.message, /Tool input validation failed/);
      assert.match(error.message, /workspace_gid must be a numeric Asana gid/);
      return true;
    }
  );
});

test("SearchTasksInputSchema enforces date formats and controlled limits", () => {
  const parsed = SearchTasksInputSchema.parse({
    workspace_gid: "123",
    due_on_after: "2026-03-01",
    limit: 25
  });

  assert.equal(parsed.limit, 25);

  assert.throws(() =>
    SearchTasksInputSchema.parse({
      workspace_gid: "123",
      due_on_after: "03-01-2026",
      limit: 200
    })
  );
});

test("UpdateTaskInputSchema rejects empty update payloads", () => {
  assert.throws(() => UpdateTaskInputSchema.parse({ task_gid: "123" }));
});

test("UpdateTaskInputSchema accepts section moves as valid updates", () => {
  const parsed = UpdateTaskInputSchema.parse({ task_gid: "123", section_gid: "999" });
  assert.equal(parsed.section_gid, "999");
});

test("withRetry retries rate-limited operations within the bounded limit", async () => {
  let attempts = 0;

  const result = await withRetry(
    async () => {
      attempts += 1;
      if (attempts < 3) {
        throw new RateLimitError("retry", 0);
      }

      return "ok";
    },
    (error) => error instanceof RateLimitError,
    { maxAttempts: 3, baseDelayMs: 0 }
  );

  assert.equal(result, "ok");
  assert.equal(attempts, 3);
});

test("logger redacts token and comment-like fields", () => {
  const originalError = console.error;
  const lines: string[] = [];

  console.error = (message?: unknown) => {
    lines.push(String(message));
  };

  try {
    logger.info("test", {
      asanaAccessToken: "secret-token",
      commentText: "secret comment body"
    });
  } finally {
    console.error = originalError;
  }

  assert.equal(lines.length, 1);
  assert.doesNotMatch(lines[0], /secret-token/);
  assert.doesNotMatch(lines[0], /secret comment body/);
  assert.match(lines[0], /\[REDACTED\]/);
});
