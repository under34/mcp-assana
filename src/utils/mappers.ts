import {
  AsanaProject,
  AsanaTaskSummary,
  AsanaWorkspace
} from "../clients/asanaClient.js";

export interface WorkspaceDto {
  gid: string;
  name: string;
}

export interface ProjectDto {
  gid: string;
  name: string;
  archived: boolean;
}

export interface TaskSummaryDto {
  gid: string;
  name: string;
  completed: boolean;
  due_on: string | null;
  assignee: {
    gid: string | null;
    name: string | null;
  } | null;
  project_names: string[];
  permalink_url: string | null;
}

export function mapWorkspace(workspace: AsanaWorkspace): WorkspaceDto {
  return {
    gid: workspace.gid,
    name: workspace.name
  };
}

export function mapProject(project: AsanaProject): ProjectDto {
  return {
    gid: project.gid,
    name: project.name,
    archived: Boolean(project.archived)
  };
}

export function mapTaskSummary(task: AsanaTaskSummary): TaskSummaryDto {
  return {
    gid: task.gid,
    name: task.name,
    completed: Boolean(task.completed),
    due_on: task.due_on ?? null,
    assignee: task.assignee
      ? {
          gid: task.assignee.gid ?? null,
          name: task.assignee.name ?? null
        }
      : null,
    project_names:
      task.memberships
        ?.map((membership) => membership.project?.name)
        .filter((name): name is string => Boolean(name)) ?? [],
    permalink_url: task.permalink_url ?? null
  };
}
