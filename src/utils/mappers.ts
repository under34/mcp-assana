import { AsanaProject, AsanaWorkspace } from "../clients/asanaClient.js";

export interface WorkspaceDto {
  gid: string;
  name: string;
}

export interface ProjectDto {
  gid: string;
  name: string;
  archived: boolean;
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
