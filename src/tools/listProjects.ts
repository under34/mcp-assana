import { AsanaClient } from "../clients/asanaClient.js";
import { ListProjectsInput } from "../schemas/listProjects.js";
import { mapProject } from "../utils/mappers.js";

export async function listProjectsTool(
  asanaClient: AsanaClient,
  input: ListProjectsInput
): Promise<{
  content: Array<{ type: "text"; text: string }>;
}> {
  const projects = await asanaClient.listProjects(input.workspace_gid, input.archived);

  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(
          {
            workspace_gid: input.workspace_gid,
            projects: projects.map(mapProject)
          },
          null,
          2
        )
      }
    ]
  };
}
