import { AsanaClient } from "../clients/asanaClient.js";
import { mapWorkspace } from "../utils/mappers.js";

export async function listWorkspacesTool(asanaClient: AsanaClient): Promise<{
  content: Array<{ type: "text"; text: string }>;
}> {
  const workspaces = await asanaClient.listWorkspaces();

  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(
          {
            workspaces: workspaces.map(mapWorkspace)
          },
          null,
          2
        )
      }
    ]
  };
}
