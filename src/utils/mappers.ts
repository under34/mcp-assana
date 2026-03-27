import {
  AsanaProject,
  AsanaSection,
  AsanaTaskDetail,
  AsanaTaskSummary,
  AsanaTaskWriteResult,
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

export interface SectionDto {
  gid: string;
  name: string;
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

export interface TaskDetailDto {
  gid: string;
  name: string;
  completed: boolean;
  notes: string | null;
  due_on: string | null;
  permalink_url: string | null;
  assignee: {
    gid: string | null;
    name: string | null;
  } | null;
  memberships: Array<{
    project: {
      gid: string | null;
      name: string | null;
    } | null;
    section: {
      gid: string | null;
      name: string | null;
    } | null;
  }>;
  custom_fields: Array<{
    gid: string | null;
    name: string | null;
    display_value: string | null;
    resource_subtype: string | null;
    enabled: boolean;
  }>;
}

export interface TaskWriteResultDto {
  gid: string;
  name: string;
  completed: boolean;
  notes: string | null;
  due_on: string | null;
  permalink_url: string | null;
  assignee: {
    gid: string | null;
    name: string | null;
  } | null;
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

export function mapSection(section: AsanaSection): SectionDto {
  return {
    gid: section.gid,
    name: section.name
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

export function mapTaskDetail(task: AsanaTaskDetail): TaskDetailDto {
  return {
    gid: task.gid,
    name: task.name,
    completed: Boolean(task.completed),
    notes: task.notes ?? null,
    due_on: task.due_on ?? null,
    permalink_url: task.permalink_url ?? null,
    assignee: task.assignee
      ? {
          gid: task.assignee.gid ?? null,
          name: task.assignee.name ?? null
        }
      : null,
    memberships:
      task.memberships?.map((membership) => ({
        project: membership.project
          ? {
              gid: membership.project.gid ?? null,
              name: membership.project.name ?? null
            }
          : null,
        section: membership.section
          ? {
              gid: membership.section.gid ?? null,
              name: membership.section.name ?? null
            }
          : null
      })) ?? [],
    custom_fields:
      task.custom_fields?.map((field) => ({
        gid: field.gid ?? null,
        name: field.name ?? null,
        display_value: field.display_value ?? null,
        resource_subtype: field.resource_subtype ?? null,
        enabled: Boolean(field.enabled)
      })) ?? []
  };
}

export function mapTaskWriteResult(task: AsanaTaskWriteResult): TaskWriteResultDto {
  return {
    gid: task.gid,
    name: task.name,
    completed: Boolean(task.completed),
    notes: task.notes ?? null,
    due_on: task.due_on ?? null,
    permalink_url: task.permalink_url ?? null,
    assignee: task.assignee
      ? {
          gid: task.assignee.gid ?? null,
          name: task.assignee.name ?? null
        }
      : null
  };
}
