# asana-codex-mcp

Local MCP server for Codex that integrates with Asana over `stdio`.

## Runtime Model

This project is intentionally local-only.

- Codex starts the server as a local child process.
- The server communicates over `stdio`.
- `stdout` is reserved for MCP protocol frames only; operational logs are emitted to `stderr`.
- There is no public HTTP endpoint.
- Authentication uses `ASANA_ACCESS_TOKEN` from the local environment.

## Requirements

- Node.js 20+
- npm
- An Asana personal access token

## Install

```bash
npm install
```

## Configure Environment

Copy the example environment file and set your real values:

```bash
cp .env.example .env
```

Required:

- `ASANA_ACCESS_TOKEN`: your Asana personal access token

Optional scope limiting:

- `ASANA_DEFAULT_WORKSPACE_GID`: numeric Asana workspace gid
- `ASANA_ALLOWED_PROJECT_GIDS`: comma-separated numeric project gids

Example:

```env
ASANA_ACCESS_TOKEN=1234567890
ASANA_DEFAULT_WORKSPACE_GID=12001234567890
ASANA_ALLOWED_PROJECT_GIDS=12001234567891,12001234567892
```

## Build

```bash
npm run build
```

Build output is written to `dist/server.js`.

## Run Locally

For direct local execution:

```bash
node dist/server.js
```

For development:

```bash
npm run dev
```

## Codex Configuration

Use an absolute path to the built server in your local Codex MCP config.

Example file: [.codex/config.toml.example](/home/under/projects/ai/mcp-assana/.codex/config.toml.example)

```toml
[mcp_servers.asana]
command = "node"
args = ["/absolute/path/to/asana-codex-mcp/dist/server.js"]

[mcp_servers.asana.env]
ASANA_ACCESS_TOKEN = "your_asana_pat_here"
ASANA_DEFAULT_WORKSPACE_GID = ""
ASANA_ALLOWED_PROJECT_GIDS = ""
```

Replace `/absolute/path/to/asana-codex-mcp/dist/server.js` with the real absolute path on your machine.

## Validation Notes

- `ASANA_ACCESS_TOKEN` must be present.
- Workspace and project scope values must be numeric Asana gids.
- Duplicate gids in `ASANA_ALLOWED_PROJECT_GIDS` are removed during config loading.
- A local `.env` file is loaded automatically when present.
- Startup failures return readable configuration errors.

## Tool Contracts

Implemented V1 tools:

### `asana_list_workspaces`

Input:

- no arguments

Output:

- `workspaces[]`
- each item: `gid`, `name`

Use when:

- you need to discover the correct workspace before any project or task operation

### `asana_list_projects`

Input:

- `workspace_gid` required
- `archived` optional

Output:

- `workspace_gid`
- `projects[]`
- each item: `gid`, `name`, `archived`

Use when:

- you already know the workspace and need the correct project context

### `asana_list_sections`

Input:

- `project_gid` required

Output:

- `project_gid`
- `sections[]`
- each item: `gid`, `name`

Use when:

- you know the project and need the available sections or columns such as `Backlog`, `In progress`, or `DONE`

### `asana_search_tasks`

Input:

- `workspace_gid` required
- optional: `text`, `project_gid`, `assignee_gid`, `completed`, `due_on_after`, `due_on_before`, `limit`

Output:

- `workspace_gid`
- `count`
- `tasks[]`
- each item: `gid`, `name`, `completed`, `due_on`, `assignee`, `project_names`, `permalink_url`

Use when:

- you need to identify the correct task before reading details or mutating it

### `asana_get_task`

Input:

- `task_gid` required

Output:

- `task`
- fields: `gid`, `name`, `completed`, `notes`, `due_on`, `permalink_url`, `assignee`, `memberships`, `custom_fields`

Use when:

- you need the current source of truth for a specific task
- you need to verify state after a write operation

### `asana_create_task`

Input:

- `workspace_gid` required
- `name` required
- optional: `project_gid`, `notes`, `assignee_gid`, `due_on`

Output:

- `task`
- fields: `gid`, `name`, `completed`, `notes`, `due_on`, `permalink_url`, `assignee`

Use when:

- you need to create new tracked work directly from Codex

### `asana_update_task`

Input:

- `task_gid` required
- at least one of: `name`, `notes`, `assignee_gid`, `due_on`, `completed`, `section_gid`

Output:

- `task`
- fields: `gid`, `name`, `completed`, `notes`, `due_on`, `permalink_url`, `assignee`

Use when:

- you already know the exact task and need to update its operational state
- you need to move a task into another section such as `DONE` by passing `section_gid`

### `asana_add_comment`

Input:

- `task_gid` required
- `text` required

Output:

- `comment`
- fields: `story_gid`, `task_gid`, `created`, `task_permalink_url`

Use when:

- you want to add operational context after confirming the right task

## Recommended Codex Workflows

### Read Workflow

1. Run `asana_list_workspaces` if the workspace is not known.
2. Run `asana_list_projects` if the project context is unclear.
3. Run `asana_list_sections` if you need a target section gid for a move.
4. Run `asana_search_tasks` with narrow filters.
5. Run `asana_get_task` on the selected `task_gid`.

### Create Workflow

1. Identify the target workspace and optional project.
2. Run `asana_create_task`.
3. If needed, run `asana_get_task` on the returned `gid` for source-of-truth verification.

### Update Workflow

1. Use `asana_search_tasks` if the exact `task_gid` is not already known.
2. Confirm the target with `asana_get_task`.
3. Run `asana_update_task`.
4. Pass `section_gid` when the task also needs to be moved into another section such as `DONE`.
5. If the state must be rechecked, use `asana_get_task`, not search, as the final verification step.

### Comment Workflow

1. Use search and confirm first if the task selection is ambiguous.
2. Run `asana_add_comment`.
3. Use the returned `task_permalink_url` when you need a direct reference back to Asana.

## Adoption Path

This connector is intended to replace two weak patterns:

- manual context switching between Codex and the Asana UI
- ad hoc local scripts with inconsistent contracts and no shared safety rules

Recommended adoption path:

1. Start with read-only discovery using `asana_list_workspaces`, `asana_list_projects`, `asana_search_tasks`, and `asana_get_task`.
2. Adopt controlled writes with `asana_create_task` and `asana_update_task`.
3. Add `asana_add_comment` once task selection workflows are stable.

## Manual Verification

For a real-account validation pass, use the smoke checklist in [manual-smoke-test.md](/home/under/projects/ai/mcp-assana/docs/manual-smoke-test.md).

## Extension Guardrails

When adding new tools, keep the MVP contract intact:

- do not add generic raw-request passthrough tools
- keep all Asana HTTP calls inside `src/clients/asanaClient.ts`
- validate every tool input through shared schemas and `parseToolInput`
- return mapped DTOs, not raw Asana payloads
- preserve structured redacted logging
- prefer `get_task` over search for post-write verification
- add tests for success, validation failure, and normalized API failure behavior

## Live Smoke Notes

The connector has been smoke-tested against a real Asana workspace for:

- `asana_list_workspaces`
- `asana_list_projects`
- `asana_create_task`
- `asana_get_task`
- `asana_update_task`
- `asana_add_comment`

Observed caveat:

- `asana_search_tasks` may return an Asana `402` on some accounts or plans even when the rest of the connector is working correctly. Treat that as an account/API capability issue first, not as proof that the local MCP server is broken.
