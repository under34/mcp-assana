# asana-codex-mcp

Local MCP server for Codex that integrates with Asana over `stdio`.

## Runtime Model

This project is intentionally local-only.

- Codex starts the server as a local child process.
- The server communicates over `stdio`.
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

## Current Bootstrap Tools

The current foundation exposes temporary bootstrap tools:

- `asana_server_info`
- `asana_validate_runtime`

These exist to verify local runtime setup while the full V1 Asana toolset is being implemented.

## Validation Notes

- `ASANA_ACCESS_TOKEN` must be present.
- Workspace and project scope values must be numeric Asana gids.
- Duplicate gids in `ASANA_ALLOWED_PROJECT_GIDS` are removed during config loading.
- Startup failures return readable configuration errors.
