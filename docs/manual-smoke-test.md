# Manual Smoke Test

This checklist validates the local MVP against a real Asana account.

## Prerequisites

- `.env` contains a real `ASANA_ACCESS_TOKEN`
- optional scope values are set intentionally
- `.codex/config.toml` points to the absolute path of `dist/server.js`
- the project is built with `npm run build`

## Startup Check

1. Start Codex with the local MCP config enabled.
2. Confirm the server loads without a startup configuration error.
3. Confirm the exposed Asana tool list contains exactly:
   - `asana_list_workspaces`
   - `asana_list_projects`
   - `asana_list_sections`
   - `asana_search_tasks`
   - `asana_get_task`
   - `asana_create_task`
   - `asana_update_task`
   - `asana_add_comment`

## Read Path

### 1. List Workspaces

Prompt:

```text
Use asana_list_workspaces and show me the available workspaces.
```

Expected:

- returns only `gid` and `name`
- no token leakage
- if scope is restricted to one workspace, only that workspace is returned

### 2. List Projects

Prompt:

```text
Use asana_list_projects for workspace_gid <workspace_gid>.
```

Expected:

- returns only `gid`, `name`, `archived`
- respects the `archived` filter when provided
- if allowed projects are configured, only allowed projects are returned

### 3. List Sections

Prompt:

```text
Use asana_list_sections for project_gid <project_gid>.
```

Expected:

- returns only `gid` and `name`
- can be used to discover the `DONE` section gid before moving a task

### 4. Search Tasks

Prompt:

```text
Use asana_search_tasks in workspace_gid <workspace_gid> with text "<query>" and limit 5.
```

Expected:

- returns minimal task summaries only
- respects `limit`
- optional filters work: `project_gid`, `assignee_gid`, `completed`, `due_on_after`, `due_on_before`

### 5. Get Task

Prompt:

```text
Use asana_get_task for task_gid <task_gid>.
```

Expected:

- returns the detailed DTO only
- includes `notes`, `memberships`, `custom_fields`, `permalink_url` when available
- inaccessible or invalid tasks return a normalized readable error

## Write Path

Use a disposable test task for the next steps.

### 5. Create Task

Prompt:

```text
Use asana_create_task with workspace_gid <workspace_gid>, name "MCP smoke test", notes "created by smoke test".
```

Expected:

- returns a created task DTO with `gid`
- does not require search to confirm success
- if project scope is enforced, creation without an allowed `project_gid` should fail clearly

### 6. Update Task

Prompt:

```text
Use asana_update_task for task_gid <created_task_gid> and set completed to true. If you want to move it to DONE, also pass section_gid <done_section_gid>.
```

Expected:

- returns a simplified post-update DTO
- unsupported or empty updates are rejected clearly
- verification should rely on direct response or `asana_get_task`, not search

### 7. Add Comment

Prompt:

```text
Use asana_add_comment for task_gid <created_task_gid> with text "Smoke test comment".
```

Expected:

- returns `story_gid`, `task_gid`, `created`
- includes `task_permalink_url` when retrievable
- if permalink lookup fails after comment creation, the operation should still report comment success

## Negative Checks

### Invalid GID

Prompt:

```text
Use asana_get_task for task_gid abc.
```

Expected:

- validation fails before any Asana API call
- response is readable and normalized

### Out-of-Scope Resource

Prompt:

```text
Use asana_list_projects for a workspace outside the configured scope.
```

Expected:

- returns a clear `FORBIDDEN`-style error
- no raw Asana payload noise

### Rate Limit / Auth Failure

Expected:

- `401`, `403`, `404`, and `429` failures stay readable and action-oriented
- no token values appear in logs or responses

## Exit Criteria

The smoke test is successful when:

- all 7 V1 tools execute successfully for at least one real workflow
- invalid input is rejected locally and readably
- scope guardrails behave as configured
- create, update, and comment operations succeed without relying on search for confirmation
