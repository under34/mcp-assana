import assert from "node:assert/strict";
import test, { mock } from "node:test";

import { AsanaClient } from "../src/clients/asanaClient.js";
import { AppError, RateLimitError } from "../src/utils/errors.js";

const config = {
  asanaAccessToken: "test-token",
  asanaAllowedProjectGids: [],
  asanaDefaultWorkspaceGid: undefined
};

test("AsanaClient lists workspaces from API data", async () => {
  const restore = mock.method(globalThis, "fetch", async () =>
    new Response(
      JSON.stringify({
        data: [{ gid: "1", name: "Engineering", is_organization: true }]
      }),
      { status: 200, headers: { "content-type": "application/json" } }
    )
  );

  try {
    const client = new AsanaClient(config);
    const workspaces = await client.listWorkspaces();
    assert.deepEqual(workspaces, [{ gid: "1", name: "Engineering", is_organization: true }]);
  } finally {
    restore.mock.restore();
  }
});

test("AsanaClient normalizes unauthorized createTask failures", async () => {
  const restore = mock.method(globalThis, "fetch", async () =>
    new Response(JSON.stringify({ errors: [{ message: "No auth" }] }), { status: 401 })
  );

  try {
    const client = new AsanaClient(config);
    await assert.rejects(
      () => client.createTask({ workspace_gid: "1", name: "New task" }),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.code, "UNAUTHORIZED");
        assert.match(error.message, /create task/);
        return true;
      }
    );
  } finally {
    restore.mock.restore();
  }
});

test("AsanaClient enforces configured workspace scope before project listing", async () => {
  const client = new AsanaClient({
    ...config,
    asanaDefaultWorkspaceGid: "42"
  });

  await assert.rejects(
    () => client.listProjects("99"),
    (error: unknown) => {
      assert.ok(error instanceof AppError);
      assert.equal(error.code, "FORBIDDEN");
      assert.match(error.message, /outside the configured scope/);
      return true;
    }
  );
});

test("AsanaClient enforces allowed projects when creating tasks", async () => {
  const client = new AsanaClient({
    ...config,
    asanaAllowedProjectGids: ["77"]
  });

  await assert.rejects(
    () => client.createTask({ workspace_gid: "1", name: "Scoped task" }),
    (error: unknown) => {
      assert.ok(error instanceof AppError);
      assert.equal(error.code, "FORBIDDEN");
      assert.match(error.message, /allowed project_gid/);
      return true;
    }
  );
});

test("AsanaClient lists sections for a project", async () => {
  const restore = mock.method(globalThis, "fetch", async () =>
    new Response(
      JSON.stringify({
        data: [
          { gid: "3", name: "Backlog" },
          { gid: "4", name: "DONE" }
        ]
      }),
      { status: 200, headers: { "content-type": "application/json" } }
    )
  );

  try {
    const client = new AsanaClient(config);
    const sections = await client.listSections("10");
    assert.deepEqual(sections, [
      { gid: "3", name: "Backlog" },
      { gid: "4", name: "DONE" }
    ]);
  } finally {
    restore.mock.restore();
  }
});

test("AsanaClient enforces allowed projects when listing sections", async () => {
  const client = new AsanaClient({
    ...config,
    asanaAllowedProjectGids: ["77"]
  });

  await assert.rejects(
    () => client.listSections("99"),
    (error: unknown) => {
      assert.ok(error instanceof AppError);
      assert.equal(error.code, "FORBIDDEN");
      assert.match(error.message, /outside the configured scope/);
      return true;
    }
  );
});

test("AsanaClient retries rate-limited updateTask requests and succeeds", async () => {
  let calls = 0;
  const restore = mock.method(globalThis, "fetch", async () => {
    calls += 1;

    if (calls < 3) {
      return new Response(JSON.stringify({ errors: [{ message: "Slow down" }] }), {
        status: 429,
        headers: { "retry-after": "0" }
      });
    }

    return new Response(
      JSON.stringify({
        data: {
          gid: "10",
          name: "Updated",
          completed: true
        }
      }),
      { status: 200, headers: { "content-type": "application/json" } }
    );
  });

  try {
    const client = new AsanaClient(config);
    const result = await client.updateTask({ task_gid: "10", completed: true });
    assert.equal(calls, 4);
    assert.equal(result.gid, "10");
    assert.equal(result.completed, true);
  } finally {
    restore.mock.restore();
  }
});

test("AsanaClient moves a task to a section during updateTask", async () => {
  const requests: Array<{ url: string; method: string; body: string | null }> = [];
  let taskFetches = 0;

  const restore = mock.method(globalThis, "fetch", async (input, init) => {
    const url = String(input);
    const method = init?.method ?? "GET";
    const body = typeof init?.body === "string" ? init.body : null;
    requests.push({ url, method, body });

    if (url.includes("/tasks/10?")) {
      taskFetches += 1;

      return new Response(
        JSON.stringify({
          data: {
            gid: "10",
            name: "Updated",
            completed: taskFetches > 1,
            notes: "note",
            due_on: null,
            permalink_url: "https://app.asana.com/0/10/10",
            assignee: null,
            memberships: [
              {
                project: { gid: "77", name: "assana-gpt-test" },
                section:
                  taskFetches > 1
                    ? { gid: "999", name: "DONE" }
                    : { gid: "5", name: "Backlog" }
              }
            ],
            custom_fields: []
          }
        }),
        { status: 200, headers: { "content-type": "application/json" } }
      );
    }

    if (url.endsWith("/tasks/10")) {
      return new Response(
        JSON.stringify({
          data: {
            gid: "10",
            name: "Updated",
            completed: true,
            notes: "note",
            due_on: null,
            permalink_url: "https://app.asana.com/0/10/10",
            assignee: null
          }
        }),
        { status: 200, headers: { "content-type": "application/json" } }
      );
    }

    if (url.endsWith("/sections/999/addTask")) {
      return new Response(JSON.stringify({ data: {} }), {
        status: 200,
        headers: { "content-type": "application/json" }
      });
    }

    throw new Error(`Unexpected fetch call: ${method} ${url}`);
  });

  try {
    const client = new AsanaClient(config);
    const result = await client.updateTask({
      task_gid: "10",
      completed: true,
      section_gid: "999"
    });

    assert.equal(result.gid, "10");
    assert.equal(result.completed, true);
    assert.equal(taskFetches, 2);
    assert.equal(
      requests.some(
        (request) =>
          request.url.endsWith("/sections/999/addTask") &&
          request.method === "POST" &&
          request.body === JSON.stringify({ data: { task: "10" } })
      ),
      true
    );
  } finally {
    restore.mock.restore();
  }
});

test("AsanaClient returns task detail for getTask", async () => {
  const restore = mock.method(globalThis, "fetch", async () =>
    new Response(
      JSON.stringify({
        data: {
          gid: "9",
          name: "Investigate issue",
          completed: false,
          notes: "context"
        }
      }),
      { status: 200, headers: { "content-type": "application/json" } }
    )
  );

  try {
    const client = new AsanaClient(config);
    const task = await client.getTask("9");
    assert.equal(task.gid, "9");
    assert.equal(task.name, "Investigate issue");
  } finally {
    restore.mock.restore();
  }
});

test("AsanaClient normalizes rate-limit errors when retries are exhausted", async () => {
  const restore = mock.method(globalThis, "fetch", async () =>
    new Response(JSON.stringify({ errors: [{ message: "Slow down" }] }), {
      status: 429,
      headers: { "retry-after": "0" }
    })
  );

  try {
    const client = new AsanaClient(config);
    await assert.rejects(
      () => client.addComment({ task_gid: "11", text: "Ping" }),
      (error: unknown) => {
        assert.ok(error instanceof RateLimitError);
        assert.match(error.message, /add comment/);
        return true;
      }
    );
  } finally {
    restore.mock.restore();
  }
});
