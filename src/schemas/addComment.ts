import { z } from "zod";

import { AsanaGidSchema } from "./common.js";

export const AddCommentInputSchema = z.object({
  task_gid: AsanaGidSchema,
  text: z.string().trim().min(1, "must be provided")
});

export type AddCommentInput = z.infer<typeof AddCommentInputSchema>;
