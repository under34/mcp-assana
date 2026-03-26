import { z } from "zod";

const ConfigSchema = z.object({
  asanaAccessToken: z.string().trim().min(1),
  asanaDefaultWorkspaceGid: z.string().trim().optional(),
  asanaAllowedProjectGids: z.array(z.string().trim().min(1)).default([])
});

export type AppConfig = z.infer<typeof ConfigSchema>;

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const allowedProjectGids = (env.ASANA_ALLOWED_PROJECT_GIDS ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  return ConfigSchema.parse({
    asanaAccessToken: env.ASANA_ACCESS_TOKEN,
    asanaDefaultWorkspaceGid: env.ASANA_DEFAULT_WORKSPACE_GID?.trim() || undefined,
    asanaAllowedProjectGids: allowedProjectGids
  });
}
