import { AsanaClient } from "../clients/asanaClient.js";
import { AddCommentInput } from "../schemas/addComment.js";
import { logger } from "../utils/logger.js";

export async function addCommentTool(
  asanaClient: AsanaClient,
  input: AddCommentInput
): Promise<{
  content: Array<{ type: "text"; text: string }>;
}> {
  const story = await asanaClient.addComment(input);
  let taskPermalinkUrl: string | null = null;

  try {
    const task = await asanaClient.getTask(input.task_gid);
    taskPermalinkUrl = task.permalink_url ?? null;
  } catch (error) {
    logger.warn("Comment created but permalink lookup failed", {
      event: "tool.add_comment.permalink_lookup_failed",
      taskGid: input.task_gid,
      errorMessage: error instanceof Error ? error.message : String(error)
    });
  }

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
              task_permalink_url: taskPermalinkUrl
            }
          },
          null,
          2
        )
      }
    ]
  };
}
