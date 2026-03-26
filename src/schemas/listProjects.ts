import { z } from "zod";

import { AsanaGidSchema } from "./common.js";

export const ListProjectsInputSchema = z.object({
  workspace_gid: AsanaGidSchema,
  archived: z.boolean().optional()
});

export type ListProjectsInput = z.infer<typeof ListProjectsInputSchema>;
