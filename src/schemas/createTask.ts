import { z } from "zod";

import { AsanaGidSchema, DateOnlySchema } from "./common.js";

export const CreateTaskInputSchema = z.object({
  workspace_gid: AsanaGidSchema,
  name: z.string().trim().min(1, "must be provided"),
  project_gid: AsanaGidSchema.optional(),
  notes: z.string().trim().min(1).optional(),
  assignee_gid: AsanaGidSchema.optional(),
  due_on: DateOnlySchema.optional()
});

export type CreateTaskInput = z.infer<typeof CreateTaskInputSchema>;
