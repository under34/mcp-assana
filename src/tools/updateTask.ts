import { AsanaClient } from "../clients/asanaClient.js";
import { UpdateTaskInput } from "../schemas/updateTask.js";
import { mapTaskWriteResult } from "../utils/mappers.js";

export async function updateTaskTool(
  asanaClient: AsanaClient,
  input: UpdateTaskInput
): Promise<{
  content: Array<{ type: "text"; text: string }>;
}> {
  const task = await asanaClient.updateTask(input);

  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(
          {
            task: mapTaskWriteResult(task)
          },
          null,
          2
        )
      }
    ]
  };
}
