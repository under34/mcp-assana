import { z } from "zod";

import { AsanaGidSchema } from "./common.js";

export const ListSectionsInputSchema = z.object({
  project_gid: AsanaGidSchema
});

export type ListSectionsInput = z.infer<typeof ListSectionsInputSchema>;
