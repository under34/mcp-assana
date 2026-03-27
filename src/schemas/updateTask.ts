import { z } from "zod";

import { AsanaGidSchema, DateOnlySchema } from "./common.js";

export const UpdateTaskInputSchema = z
  .object({
    task_gid: AsanaGidSchema,
    name: z.string().trim().min(1).optional(),
    notes: z.string().trim().min(1).optional(),
    assignee_gid: AsanaGidSchema.optional(),
    due_on: DateOnlySchema.optional(),
    completed: z.boolean().optional(),
    section_gid: AsanaGidSchema.optional()
  })
  .superRefine((input, context) => {
    if (
      input.name === undefined &&
      input.notes === undefined &&
      input.assignee_gid === undefined &&
      input.due_on === undefined &&
      input.completed === undefined &&
      input.section_gid === undefined
    ) {
      context.addIssue({
        code: "custom",
        message: "at least one updatable field must be provided",
        path: ["task_gid"]
      });
    }
  });

export type UpdateTaskInput = z.infer<typeof UpdateTaskInputSchema>;
