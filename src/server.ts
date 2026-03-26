import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

import { loadConfig } from "./config.js";

async function main(): Promise<void> {
  const config = loadConfig();

  const server = new McpServer({
    name: "asana-codex-mcp",
    version: "0.1.0"
  });

  server.tool(
    "asana_server_info",
    "Returns the local MCP server foundation status and current configuration scope.",
    {},
    async () => ({
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              name: "asana-codex-mcp",
              version: "0.1.0",
              transport: "stdio",
              hasDefaultWorkspace: Boolean(config.asanaDefaultWorkspaceGid),
              allowedProjectGidCount: config.asanaAllowedProjectGids.length
            },
            null,
            2
          )
        }
      ]
    })
  );

  server.tool(
    "asana_validate_runtime",
    "Validates that the local runtime configuration is loaded and usable.",
    {
      expectWorkspaceScoped: z.boolean().optional()
    },
    async ({ expectWorkspaceScoped }) => {
      const isWorkspaceScoped = Boolean(config.asanaDefaultWorkspaceGid);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                runtimeReady: true,
                transport: "stdio",
                workspaceScoped: isWorkspaceScoped,
                expectationMet:
                  expectWorkspaceScoped === undefined ||
                  expectWorkspaceScoped === isWorkspaceScoped
              },
              null,
              2
            )
          }
        ]
      };
    }
  );

  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Failed to start asana-codex-mcp: ${message}`);
  process.exitCode = 1;
});
