import { AsanaClient } from "../clients/asanaClient.js";
import { SearchTasksInput } from "../schemas/searchTasks.js";
import { mapTaskSummary } from "../utils/mappers.js";

export async function searchTasksTool(
  asanaClient: AsanaClient,
  input: SearchTasksInput
): Promise<{
  content: Array<{ type: "text"; text: string }>;
}> {
  const tasks = await asanaClient.searchTasks(input);

  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(
          {
            workspace_gid: input.workspace_gid,
            count: tasks.length,
            tasks: tasks.map(mapTaskSummary)
          },
          null,
          2
        )
      }
    ]
  };
}
