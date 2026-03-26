import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { z } from "zod";

import { AsanaGidSchema } from "./schemas/common.js";
import { ConfigurationError } from "./utils/errors.js";

const ConfigSchema = z.object({
  asanaAccessToken: z.string().trim().min(1, "must be provided"),
  asanaDefaultWorkspaceGid: AsanaGidSchema.optional(),
  asanaAllowedProjectGids: z.array(AsanaGidSchema).default([])
});

export type AppConfig = z.infer<typeof ConfigSchema>;

function loadDotEnvFile(cwd = process.cwd()): Record<string, string> {
  const envPath = path.join(cwd, ".env");

  if (!existsSync(envPath)) {
    return {};
  }

  const contents = readFileSync(envPath, "utf8");
  const entries = contents
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith("#"))
    .map((line) => {
      const separatorIndex = line.indexOf("=");

      if (separatorIndex < 0) {
        return undefined;
      }

      const key = line.slice(0, separatorIndex).trim();
      const rawValue = line.slice(separatorIndex + 1).trim();
      const value = rawValue.replace(/^['"]|['"]$/g, "");

      return [key, value] as const;
    })
    .filter((entry): entry is readonly [string, string] => Boolean(entry));

  return Object.fromEntries(entries);
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const envFileValues = loadDotEnvFile();
  const resolvedEnv = {
    ...envFileValues,
    ...env
  };

  const allowedProjectGids = (resolvedEnv.ASANA_ALLOWED_PROJECT_GIDS ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  const result = ConfigSchema.safeParse({
    asanaAccessToken: resolvedEnv.ASANA_ACCESS_TOKEN,
    asanaDefaultWorkspaceGid: resolvedEnv.ASANA_DEFAULT_WORKSPACE_GID?.trim() || undefined,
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
