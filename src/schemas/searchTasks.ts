import { z } from "zod";

import { AsanaGidSchema, DateOnlySchema, PositiveLimitSchema } from "./common.js";

export const SearchTasksInputSchema = z.object({
  workspace_gid: AsanaGidSchema,
  text: z.string().trim().min(1).optional(),
  project_gid: AsanaGidSchema.optional(),
  assignee_gid: AsanaGidSchema.optional(),
  completed: z.boolean().optional(),
  due_on_after: DateOnlySchema.optional(),
  due_on_before: DateOnlySchema.optional(),
  limit: PositiveLimitSchema.default(20)
});

export type SearchTasksInput = z.infer<typeof SearchTasksInputSchema>;
