import { AsanaClient } from "../clients/asanaClient.js";
import { GetTaskInput } from "../schemas/getTask.js";
import { mapTaskDetail } from "../utils/mappers.js";

export async function getTaskTool(
  asanaClient: AsanaClient,
  input: GetTaskInput
): Promise<{
  content: Array<{ type: "text"; text: string }>;
}> {
  const task = await asanaClient.getTask(input.task_gid);

  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(
          {
            task: mapTaskDetail(task)
          },
          null,
          2
        )
      }
    ]
  };
}
