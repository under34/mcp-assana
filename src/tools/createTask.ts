import { AsanaClient } from "../clients/asanaClient.js";
import { CreateTaskInput } from "../schemas/createTask.js";
import { mapTaskWriteResult } from "../utils/mappers.js";

export async function createTaskTool(
  asanaClient: AsanaClient,
  input: CreateTaskInput
): Promise<{
  content: Array<{ type: "text"; text: string }>;
}> {
  const task = await asanaClient.createTask(input);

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
