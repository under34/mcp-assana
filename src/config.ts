import { z } from "zod";

const GidSchema = z.string().trim().regex(/^\d+$/, "must be a numeric Asana gid");

const ConfigSchema = z.object({
  asanaAccessToken: z.string().trim().min(1, "must be provided"),
  asanaDefaultWorkspaceGid: GidSchema.optional(),
  asanaAllowedProjectGids: z.array(GidSchema).default([])
});

export type AppConfig = z.infer<typeof ConfigSchema>;

export class ConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigurationError";
  }
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const allowedProjectGids = (env.ASANA_ALLOWED_PROJECT_GIDS ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  const result = ConfigSchema.safeParse({
    asanaAccessToken: env.ASANA_ACCESS_TOKEN,
    asanaDefaultWorkspaceGid: env.ASANA_DEFAULT_WORKSPACE_GID?.trim() || undefined,
    asanaAllowedProjectGids: [...new Set(allowedProjectGids)]
  });

  if (!result.success) {
    const issues = result.error.issues.map((issue) => {
      const path = issue.path.join(".") || "config";
      return `${path} ${issue.message}`;
    });

    throw new ConfigurationError(
      [
        "Invalid MCP runtime configuration.",
        "Set ASANA_ACCESS_TOKEN and optional workspace/project scope values correctly.",
        ...issues.map((issue) => `- ${issue}`)
      ].join("\n")
    );
  }

  return result.data;
}

export function getConfigScopeSummary(config: AppConfig): {
  hasDefaultWorkspace: boolean;
  allowedProjectGidCount: number;
  scopeMode: "workspace" | "project-list" | "unrestricted";
} {
  if (config.asanaAllowedProjectGids.length > 0) {
    return {
      hasDefaultWorkspace: Boolean(config.asanaDefaultWorkspaceGid),
      allowedProjectGidCount: config.asanaAllowedProjectGids.length,
      scopeMode: "project-list"
    };
  }

  if (config.asanaDefaultWorkspaceGid) {
    return {
      hasDefaultWorkspace: true,
      allowedProjectGidCount: 0,
      scopeMode: "workspace"
    };
  }

  return {
    hasDefaultWorkspace: false,
    allowedProjectGidCount: 0,
    scopeMode: "unrestricted"
  };
}
