import { z } from "zod";

import { AsanaGidSchema } from "./common.js";

export const GetTaskInputSchema = z.object({
  task_gid: AsanaGidSchema
});

export type GetTaskInput = z.infer<typeof GetTaskInputSchema>;
