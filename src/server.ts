import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

import { AsanaClient } from "./clients/asanaClient.js";
import { getConfigScopeSummary, loadConfig } from "./config.js";
import { AddCommentInputSchema } from "./schemas/addComment.js";
import { CreateTaskInputSchema } from "./schemas/createTask.js";
import { GetTaskInputSchema } from "./schemas/getTask.js";
import { ListProjectsInputSchema } from "./schemas/listProjects.js";
import { SearchTasksInputSchema } from "./schemas/searchTasks.js";
import { UpdateTaskInputSchema } from "./schemas/updateTask.js";
import { addCommentTool } from "./tools/addComment.js";
import { createTaskTool } from "./tools/createTask.js";
import { getTaskTool } from "./tools/getTask.js";
import { listProjectsTool } from "./tools/listProjects.js";
import { listWorkspacesTool } from "./tools/listWorkspaces.js";
import { searchTasksTool } from "./tools/searchTasks.js";
import { updateTaskTool } from "./tools/updateTask.js";
import { logger } from "./utils/logger.js";
import { ConfigurationError, RateLimitError, ValidationError, toAppError } from "./utils/errors.js";
import { withRetry } from "./utils/retry.js";
import { parseToolInput } from "./utils/validation.js";

async function main(): Promise<void> {
  const config = loadConfig();
  const scope = getConfigScopeSummary(config);
  const asanaClient = new AsanaClient(config);
  logger.info("Starting MCP server", {
    event: "server.startup",
    transport: "stdio",
    scopeMode: scope.scopeMode,
    asanaAccessToken: config.asanaAccessToken
  });

  const server = new McpServer({
    name: "asana-codex-mcp",
    version: "0.1.0"
  });

  server.tool(
    "asana_list_workspaces",
    "Lists the Asana workspaces available to the configured token.",
    {},
    async () => listWorkspacesTool(asanaClient)
  );

  server.tool(
    "asana_list_projects",
    "Lists Asana projects for a workspace, with optional archived filtering.",
    {
      workspace_gid: z.string().trim(),
      archived: z.boolean().optional()
    },
    async (input) => {
      const parsedInput = parseToolInput(ListProjectsInputSchema, input);
      return listProjectsTool(asanaClient, parsedInput);
    }
  );

  server.tool(
    "asana_add_comment",
    "Adds a comment story to an existing Asana task.",
    {
      task_gid: z.string().trim(),
      text: z.string().trim()
    },
    async (input) => {
      const parsedInput = parseToolInput(AddCommentInputSchema, input);
      return addCommentTool(asanaClient, parsedInput);
    }
  );

  server.tool(
    "asana_create_task",
    "Creates a new Asana task with a constrained set of supported fields.",
    {
      workspace_gid: z.string().trim(),
      name: z.string().trim(),
      project_gid: z.string().trim().optional(),
      notes: z.string().trim().optional(),
      assignee_gid: z.string().trim().optional(),
      due_on: z.string().trim().optional()
    },
    async (input) => {
      const parsedInput = parseToolInput(CreateTaskInputSchema, input);
      return createTaskTool(asanaClient, parsedInput);
    }
  );

  server.tool(
    "asana_update_task",
    "Updates an existing Asana task using the supported mutable fields only.",
    {
      task_gid: z.string().trim(),
      name: z.string().trim().optional(),
      notes: z.string().trim().optional(),
      assignee_gid: z.string().trim().optional(),
      due_on: z.string().trim().optional(),
      completed: z.boolean().optional()
    },
    async (input) => {
      const parsedInput = parseToolInput(UpdateTaskInputSchema, input);
      return updateTaskTool(asanaClient, parsedInput);
    }
  );

  server.tool(
    "asana_get_task",
    "Retrieves the current detailed state of a single Asana task by gid.",
    {
      task_gid: z.string().trim()
    },
    async (input) => {
      const parsedInput = parseToolInput(GetTaskInputSchema, input);
      return getTaskTool(asanaClient, parsedInput);
    }
  );

  server.tool(
    "asana_search_tasks",
    "Searches Asana tasks within a workspace using a constrained set of filters.",
    {
      workspace_gid: z.string().trim(),
      text: z.string().trim().optional(),
      project_gid: z.string().trim().optional(),
      assignee_gid: z.string().trim().optional(),
      completed: z.boolean().optional(),
      due_on_after: z.string().trim().optional(),
      due_on_before: z.string().trim().optional(),
      limit: z.number().int().optional()
    },
    async (input) => {
      const parsedInput = parseToolInput(SearchTasksInputSchema, input);
      return searchTasksTool(asanaClient, parsedInput);
    }
  );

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
              hasDefaultWorkspace: scope.hasDefaultWorkspace,
              allowedProjectGidCount: scope.allowedProjectGidCount,
              scopeMode: scope.scopeMode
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
      if (
        expectWorkspaceScoped !== undefined &&
        typeof expectWorkspaceScoped !== "boolean"
      ) {
        throw new ValidationError("expectWorkspaceScoped must be a boolean when provided");
      }

      const result = await withRetry(
        async () => {
          const isWorkspaceScoped = scope.hasDefaultWorkspace;

          return {
            runtimeReady: true,
            transport: "stdio",
            workspaceScoped: isWorkspaceScoped,
            scopeMode: scope.scopeMode,
            expectationMet:
              expectWorkspaceScoped === undefined ||
              expectWorkspaceScoped === isWorkspaceScoped
          };
        },
        () => false
      );

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(result, null, 2)
          }
        ]
      };
    }
  );

  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error: unknown) => {
  const appError = toAppError(error, "Failed to start asana-codex-mcp");

  if (error instanceof ConfigurationError) {
    logger.error(appError.message, {
      event: "server.configuration_error",
      code: appError.code,
      details: appError.details
    });
    console.error(appError.message);
  } else if (error instanceof RateLimitError || error instanceof ValidationError) {
    logger.error(appError.message, {
      event: "server.startup_error",
      code: appError.code,
      details: appError.details
    });
    console.error(`Failed to start asana-codex-mcp: ${appError.message}`);
  } else {
    logger.error(appError.message, {
      event: "server.unexpected_error",
      code: appError.code,
      details: appError.details
    });
    console.error(`Failed to start asana-codex-mcp: ${appError.message}`);
  }

  process.exitCode = 1;
});
