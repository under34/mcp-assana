import { AppConfig } from "../config.js";
import { AddCommentInput } from "../schemas/addComment.js";
import { CreateTaskInput } from "../schemas/createTask.js";
import { AppError, RateLimitError } from "../utils/errors.js";
import { logger } from "../utils/logger.js";
import { RetryContext, withRetry } from "../utils/retry.js";
import { SearchTasksInput } from "../schemas/searchTasks.js";
import { UpdateTaskInput } from "../schemas/updateTask.js";

const ASANA_API_BASE_URL = "https://app.asana.com/api/1.0";

interface AsanaListResponse<T> {
  data: T[];
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT";
  body?: string;
  operationName?: string;
}

export interface AsanaWorkspace {
  gid: string;
  name: string;
  is_organization?: boolean;
}

export interface AsanaProject {
  gid: string;
  name: string;
  archived?: boolean;
}

export interface AsanaSection {
  gid: string;
  name: string;
}

export interface AsanaTaskSummary {
  gid: string;
  name: string;
  completed?: boolean;
  due_on?: string | null;
  permalink_url?: string;
  assignee?: {
    gid?: string;
    name?: string;
  } | null;
  memberships?: Array<{
    project?: {
      gid?: string;
      name?: string;
    } | null;
  }>;
}

export interface AsanaTaskDetail {
  gid: string;
  name: string;
  completed?: boolean;
  notes?: string | null;
  due_on?: string | null;
  permalink_url?: string | null;
  assignee?: {
    gid?: string;
    name?: string;
  } | null;
  memberships?: Array<{
    project?: {
      gid?: string;
      name?: string;
    } | null;
    section?: {
      gid?: string;
      name?: string;
    } | null;
  }>;
  custom_fields?: Array<{
    gid?: string;
    name?: string;
    display_value?: string | null;
    resource_subtype?: string;
    enabled?: boolean;
  }>;
}

export interface AsanaTaskWriteResult {
  gid: string;
  name: string;
  completed?: boolean;
  notes?: string | null;
  due_on?: string | null;
  permalink_url?: string | null;
  assignee?: {
    gid?: string;
    name?: string;
  } | null;
}

export interface AsanaStoryWriteResult {
  gid: string;
  resource_subtype?: string;
  text?: string | null;
}

function getRetryAfterMs(retryAfterHeader: string | null): number | undefined {
  if (!retryAfterHeader) {
    return undefined;
  }

  const retryAfterSeconds = Number(retryAfterHeader);
  if (Number.isFinite(retryAfterSeconds) && retryAfterSeconds >= 0) {
    return retryAfterSeconds * 1000;
  }

  return undefined;
}

function shouldRetry(error: unknown, _context: RetryContext): boolean {
  if (error instanceof RateLimitError) {
    return true;
  }

  if (error instanceof AppError) {
    return error.code === "API_ERROR";
  }

  return false;
}

export class AsanaClient {
  constructor(private readonly config: AppConfig) {}

  async listWorkspaces(): Promise<AsanaWorkspace[]> {
    const url = new URL(`${ASANA_API_BASE_URL}/workspaces`);
    url.searchParams.set("opt_fields", "gid,name,is_organization");

    const response = await this.request<AsanaListResponse<AsanaWorkspace>>(url, {
      operationName: "list workspaces"
    });
    return this.filterWorkspaces(response.data);
  }

  async listProjects(workspaceGid: string, archived?: boolean): Promise<AsanaProject[]> {
    this.assertWorkspaceAccess(workspaceGid, "list projects");

    const url = new URL(`${ASANA_API_BASE_URL}/workspaces/${workspaceGid}/projects`);
    url.searchParams.set("opt_fields", "gid,name,archived");

    if (archived !== undefined) {
      url.searchParams.set("archived", String(archived));
    }

    const response = await this.request<AsanaListResponse<AsanaProject>>(url, {
      operationName: "list projects"
    });
    return this.filterProjects(response.data);
  }

  async listSections(projectGid: string): Promise<AsanaSection[]> {
    this.assertProjectAccess(projectGid, "list sections");

    const url = new URL(`${ASANA_API_BASE_URL}/projects/${projectGid}/sections`);
    url.searchParams.set("opt_fields", "gid,name");

    const response = await this.request<AsanaListResponse<AsanaSection>>(url, {
      operationName: "list sections"
    });

    return response.data;
  }

  async searchTasks(input: SearchTasksInput): Promise<AsanaTaskSummary[]> {
    this.assertWorkspaceAccess(input.workspace_gid, "search tasks");

    if (input.project_gid) {
      this.assertProjectAccess(input.project_gid, "search tasks");
    }

    const url = new URL(
      `${ASANA_API_BASE_URL}/workspaces/${input.workspace_gid}/tasks/search`
    );

    url.searchParams.set(
      "opt_fields",
      [
        "gid",
        "name",
        "completed",
        "due_on",
        "permalink_url",
        "assignee.gid",
        "assignee.name",
        "memberships.project.gid",
        "memberships.project.name"
      ].join(",")
    );
    url.searchParams.set("limit", String(input.limit));

    if (input.text) {
      url.searchParams.set("text", input.text);
    }

    if (input.project_gid) {
      url.searchParams.set("projects.any", input.project_gid);
    }

    if (input.assignee_gid) {
      url.searchParams.set("assignee.any", input.assignee_gid);
    }

    if (input.completed !== undefined) {
      url.searchParams.set("completed", String(input.completed));
    }

    if (input.due_on_after) {
      url.searchParams.set("due_on.after", input.due_on_after);
    }

    if (input.due_on_before) {
      url.searchParams.set("due_on.before", input.due_on_before);
    }

    const response = await this.request<AsanaListResponse<AsanaTaskSummary>>(url, {
      operationName: "search tasks"
    });
    return this.filterTaskSummaries(response.data);
  }

  async getTask(taskGid: string): Promise<AsanaTaskDetail> {
    const task = await this.fetchTask(taskGid, "get task");
    this.assertTaskAccess(task, "get task");
    return task;
  }

  async createTask(input: CreateTaskInput): Promise<AsanaTaskWriteResult> {
    this.assertWorkspaceAccess(input.workspace_gid, "create task");

    if (input.project_gid) {
      this.assertProjectAccess(input.project_gid, "create task");
    } else if (this.config.asanaAllowedProjectGids.length > 0) {
      throw new AppError({
        code: "FORBIDDEN",
        message: "You must provide an allowed project_gid to create task in Asana."
      });
    }

    const url = new URL(`${ASANA_API_BASE_URL}/tasks`);

    const response = await this.request<{ data: AsanaTaskWriteResult }>(url, {
      method: "POST",
      operationName: "create task",
      body: JSON.stringify({
        data: {
          workspace: input.workspace_gid,
          name: input.name,
          projects: input.project_gid ? [input.project_gid] : undefined,
          notes: input.notes,
          assignee: input.assignee_gid,
          due_on: input.due_on
        }
      })
    });

    return response.data;
  }

  async updateTask(input: UpdateTaskInput): Promise<AsanaTaskWriteResult> {
    const currentTask = await this.fetchTask(input.task_gid, "update task");
    this.assertTaskAccess(currentTask, "update task");

    const taskUpdateData = {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.notes !== undefined ? { notes: input.notes } : {}),
      ...(input.assignee_gid !== undefined ? { assignee: input.assignee_gid } : {}),
      ...(input.due_on !== undefined ? { due_on: input.due_on } : {}),
      ...(input.completed !== undefined ? { completed: input.completed } : {})
    };

    let responseData: AsanaTaskWriteResult | undefined;

    if (Object.keys(taskUpdateData).length > 0) {
      const url = new URL(`${ASANA_API_BASE_URL}/tasks/${input.task_gid}`);

      const response = await this.request<{ data: AsanaTaskWriteResult }>(url, {
        method: "PUT",
        operationName: "update task",
        body: JSON.stringify({
          data: taskUpdateData
        })
      });

      responseData = response.data;
    }

    if (input.section_gid) {
      const sectionUrl = new URL(`${ASANA_API_BASE_URL}/sections/${input.section_gid}/addTask`);

      await this.request<{ data?: unknown }>(sectionUrl, {
        method: "POST",
        operationName: "move task to section",
        body: JSON.stringify({
          data: {
            task: input.task_gid
          }
        })
      });

      const movedTask = await this.fetchTask(input.task_gid, "update task");
      return this.toTaskWriteResult(movedTask);
    }

    return responseData ?? this.toTaskWriteResult(currentTask);
  }

  async addComment(input: AddCommentInput): Promise<AsanaStoryWriteResult> {
    const currentTask = await this.fetchTask(input.task_gid, "add comment");
    this.assertTaskAccess(currentTask, "add comment");

    const url = new URL(`${ASANA_API_BASE_URL}/tasks/${input.task_gid}/stories`);

    const response = await this.request<{ data: AsanaStoryWriteResult }>(url, {
      method: "POST",
      operationName: "add comment",
      body: JSON.stringify({
        data: {
          text: input.text
        }
      })
    });

    return response.data;
  }

  private async fetchTask(taskGid: string, operationName: string): Promise<AsanaTaskDetail> {
    const url = new URL(`${ASANA_API_BASE_URL}/tasks/${taskGid}`);
    url.searchParams.set(
      "opt_fields",
      [
        "gid",
        "name",
        "completed",
        "notes",
        "due_on",
        "permalink_url",
        "assignee.gid",
        "assignee.name",
        "memberships.project.gid",
        "memberships.project.name",
        "memberships.section.gid",
        "memberships.section.name",
        "custom_fields.gid",
        "custom_fields.name",
        "custom_fields.display_value",
        "custom_fields.resource_subtype",
        "custom_fields.enabled"
      ].join(",")
    );

    const response = await this.request<{ data: AsanaTaskDetail }>(url, {
      operationName
    });
    return response.data;
  }

  private filterWorkspaces(workspaces: AsanaWorkspace[]): AsanaWorkspace[] {
    if (!this.config.asanaDefaultWorkspaceGid) {
      return workspaces;
    }

    return workspaces.filter(
      (workspace) => workspace.gid === this.config.asanaDefaultWorkspaceGid
    );
  }

  private filterProjects(projects: AsanaProject[]): AsanaProject[] {
    if (this.config.asanaAllowedProjectGids.length === 0) {
      return projects;
    }

    return projects.filter((project) =>
      this.config.asanaAllowedProjectGids.includes(project.gid)
    );
  }

  private filterTaskSummaries(tasks: AsanaTaskSummary[]): AsanaTaskSummary[] {
    if (this.config.asanaAllowedProjectGids.length === 0) {
      return tasks;
    }

    return tasks.filter((task) =>
      task.memberships?.some((membership) => {
        const projectGid = membership.project?.gid;
        return (
          projectGid !== undefined &&
          this.config.asanaAllowedProjectGids.includes(projectGid)
        );
      })
    );
  }

  private assertWorkspaceAccess(workspaceGid: string, operationName: string): void {
    if (
      this.config.asanaDefaultWorkspaceGid &&
      workspaceGid !== this.config.asanaDefaultWorkspaceGid
    ) {
      throw new AppError({
        code: "FORBIDDEN",
        message: `Workspace ${workspaceGid} is outside the configured scope for ${operationName}.`
      });
    }
  }

  private assertProjectAccess(projectGid: string, operationName: string): void {
    if (
      this.config.asanaAllowedProjectGids.length > 0 &&
      !this.config.asanaAllowedProjectGids.includes(projectGid)
    ) {
      throw new AppError({
        code: "FORBIDDEN",
        message: `Project ${projectGid} is outside the configured scope for ${operationName}.`
      });
    }
  }

  private assertTaskAccess(task: AsanaTaskDetail, operationName: string): void {
    if (this.config.asanaAllowedProjectGids.length === 0) {
      return;
    }

    const isAllowed = task.memberships?.some((membership) => {
      const projectGid = membership.project?.gid;
      return (
        projectGid !== undefined &&
        this.config.asanaAllowedProjectGids.includes(projectGid)
      );
    });

    if (!isAllowed) {
      throw new AppError({
        code: "FORBIDDEN",
        message: `Task ${task.gid} is outside the configured project scope for ${operationName}.`
      });
    }
  }

  private toTaskWriteResult(task: AsanaTaskDetail): AsanaTaskWriteResult {
    return {
      gid: task.gid,
      name: task.name,
      completed: task.completed,
      notes: task.notes,
      due_on: task.due_on,
      permalink_url: task.permalink_url,
      assignee: task.assignee
    };
  }

  private async request<T>(url: URL, init: RequestOptions = {}): Promise<T> {
    return withRetry(
      async ({ attempt, maxAttempts }) => {
        logger.debug("Calling Asana API", {
          event: "asana.request",
          method: init.method ?? "GET",
          url: url.toString(),
          attempt,
          maxAttempts
        });

        let response: Response;

        try {
          response = await fetch(url, {
            method: init.method ?? "GET",
            headers: {
              accept: "application/json",
              authorization: `Bearer ${this.config.asanaAccessToken}`,
              ...(init.body ? { "content-type": "application/json" } : {})
            },
            body: init.body
          });
        } catch (error) {
          throw new AppError({
            code: "API_ERROR",
            message: "Failed to reach Asana API.",
            cause: error
          });
        }

        if (!response.ok) {
          throw await this.normalizeError(response, init.operationName ?? "complete the request");
        }

        return (await response.json()) as T;
      },
      shouldRetry
    );
  }

  private async normalizeError(response: Response, operationName: string): Promise<AppError> {
    const retryAfterMs = getRetryAfterMs(response.headers.get("retry-after"));
    await response.text();

    logger.warn("Asana API request failed", {
      event: "asana.request_failed",
      operationName,
      status: response.status,
      retryAfterMs
    });

    switch (response.status) {
      case 401:
        return new AppError({
          code: "UNAUTHORIZED",
          message: `Asana authentication failed while attempting to ${operationName}. Check ASANA_ACCESS_TOKEN.`
        });
      case 403:
        return new AppError({
          code: "FORBIDDEN",
          message: `You do not have permission to ${operationName} in Asana.`
        });
      case 404:
        return new AppError({
          code: "NOT_FOUND",
          message: `The target Asana resource for ${operationName} was not found or is inaccessible.`
        });
      case 429:
        return new RateLimitError(
          `Asana rate limited the ${operationName} request. Retry after the indicated delay.`,
          retryAfterMs
        );
      default:
        if (response.status >= 500) {
          return new AppError({
            code: "API_ERROR",
            message: `Asana API is temporarily unavailable while attempting to ${operationName}.`,
            details: { status: response.status, operationName }
          });
        }

        return new AppError({
          code: "API_ERROR",
          message: `Asana rejected the ${operationName} request with status ${response.status}.`,
          details: { status: response.status, operationName }
        });
    }
  }
}
