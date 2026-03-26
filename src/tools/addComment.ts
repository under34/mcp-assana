import { AsanaClient } from "../clients/asanaClient.js";
import { AddCommentInput } from "../schemas/addComment.js";

export async function addCommentTool(
  asanaClient: AsanaClient,
  input: AddCommentInput
): Promise<{
  content: Array<{ type: "text"; text: string }>;
}> {
  const story = await asanaClient.addComment(input);
  const task = await asanaClient.getTask(input.task_gid);

  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(
          {
            comment: {
              story_gid: story.gid,
              task_gid: input.task_gid,
              created: true,
              task_permalink_url: task.permalink_url ?? null
            }
          },
          null,
          2
        )
      }
    ]
  };
}
