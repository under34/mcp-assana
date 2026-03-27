import assert from "node:assert/strict";
import test from "node:test";

import { addCommentTool } from "../src/tools/addComment.js";
import { createTaskTool } from "../src/tools/createTask.js";
import { getTaskTool } from "../src/tools/getTask.js";
import { listProjectsTool } from "../src/tools/listProjects.js";
import { listSectionsTool } from "../src/tools/listSections.js";
import { listWorkspacesTool } from "../src/tools/listWorkspaces.js";
import { searchTasksTool } from "../src/tools/searchTasks.js";
import { updateTaskTool } from "../src/tools/updateTask.js";
import { readToolJson } from "./helpers/result.js";

test("listWorkspacesTool returns simplified workspace DTOs", async () => {
  const result = await listWorkspacesTool({
    listWorkspaces: async () => [
      { gid: "1", name: "Engineering", is_organization: true }
    ]
  } as never);

  assert.deepEqual(readToolJson(result), {
    workspaces: [{ gid: "1", name: "Engineering" }]
  });
});

test("listProjectsTool returns simplified project DTOs", async () => {
  const result = await listProjectsTool(
    {
      listProjects: async () => [{ gid: "2", name: "Platform", archived: false }]
    } as never,
    { workspace_gid: "10", archived: false }
  );

  assert.deepEqual(readToolJson(result), {
    workspace_gid: "10",
    projects: [{ gid: "2", name: "Platform", archived: false }]
  });
});

test("listSectionsTool returns simplified section DTOs", async () => {
  const result = await listSectionsTool(
    {
      listSections: async () => [
        { gid: "3", name: "Backlog" },
        { gid: "4", name: "DONE" }
      ]
    } as never,
    { project_gid: "10" }
  );

  assert.deepEqual(readToolJson(result), {
    project_gid: "10",
    sections: [
      { gid: "3", name: "Backlog" },
      { gid: "4", name: "DONE" }
    ]
  });
});

test("searchTasksTool returns minimal task summaries", async () => {
  const result = await searchTasksTool(
    {
      searchTasks: async () => [
        {
          gid: "3",
          name: "Fix auth bug",
          completed: false,
          due_on: "2026-03-31",
          permalink_url: "https://app.asana.com/0/3/3",
          assignee: { gid: "9", name: "Under" },
          memberships: [{ project: { gid: "2", name: "Platform" } }]
        }
      ]
    } as never,
    { workspace_gid: "10", text: "auth", limit: 20 }
  );

  assert.deepEqual(readToolJson(result), {
    workspace_gid: "10",
    count: 1,
    tasks: [
      {
        gid: "3",
        name: "Fix auth bug",
        completed: false,
        due_on: "2026-03-31",
        assignee: { gid: "9", name: "Under" },
        project_names: ["Platform"],
        permalink_url: "https://app.asana.com/0/3/3"
      }
    ]
  });
});

test("getTaskTool returns detailed task DTO", async () => {
  const result = await getTaskTool(
    {
      getTask: async () => ({
        gid: "4",
        name: "Implement MCP",
        completed: true,
        notes: "done",
        due_on: "2026-04-01",
        permalink_url: "https://app.asana.com/0/4/4",
        assignee: { gid: "9", name: "Under" },
        memberships: [
          {
            project: { gid: "2", name: "Platform" },
            section: { gid: "5", name: "Done" }
          }
        ],
        custom_fields: [
          {
            gid: "6",
            name: "Priority",
            display_value: "High",
            resource_subtype: "enum",
            enabled: true
          }
        ]
      })
    } as never,
    { task_gid: "4" }
  );

  assert.deepEqual(readToolJson(result), {
    task: {
      gid: "4",
      name: "Implement MCP",
      completed: true,
      notes: "done",
      due_on: "2026-04-01",
      permalink_url: "https://app.asana.com/0/4/4",
      assignee: { gid: "9", name: "Under" },
      memberships: [
        {
          project: { gid: "2", name: "Platform" },
          section: { gid: "5", name: "Done" }
        }
      ],
      custom_fields: [
        {
          gid: "6",
          name: "Priority",
          display_value: "High",
          resource_subtype: "enum",
          enabled: true
        }
      ]
    }
  });
});

test("createTaskTool returns write confirmation DTO", async () => {
  const result = await createTaskTool(
    {
      createTask: async () => ({
        gid: "7",
        name: "New task",
        completed: false,
        notes: "note",
        due_on: "2026-04-02",
        permalink_url: "https://app.asana.com/0/7/7",
        assignee: { gid: "9", name: "Under" }
      })
    } as never,
    { workspace_gid: "10", name: "New task", notes: "note", due_on: "2026-04-02" }
  );

  assert.deepEqual(readToolJson(result), {
    task: {
      gid: "7",
      name: "New task",
      completed: false,
      notes: "note",
      due_on: "2026-04-02",
      permalink_url: "https://app.asana.com/0/7/7",
      assignee: { gid: "9", name: "Under" }
    }
  });
});

test("updateTaskTool returns post-update confirmation DTO", async () => {
  const result = await updateTaskTool(
    {
      updateTask: async () => ({
        gid: "8",
        name: "Updated task",
        completed: true,
        notes: "updated",
        due_on: "2026-04-03",
        permalink_url: "https://app.asana.com/0/8/8",
        assignee: { gid: "9", name: "Under" }
      })
    } as never,
    { task_gid: "8", completed: true, section_gid: "5" }
  );

  assert.deepEqual(readToolJson(result), {
    task: {
      gid: "8",
      name: "Updated task",
      completed: true,
      notes: "updated",
      due_on: "2026-04-03",
      permalink_url: "https://app.asana.com/0/8/8",
      assignee: { gid: "9", name: "Under" }
    }
  });
});

test("addCommentTool returns readable confirmation with task permalink", async () => {
  const result = await addCommentTool(
    {
      addComment: async () => ({ gid: "11", resource_subtype: "comment_added" }),
      getTask: async () => ({ permalink_url: "https://app.asana.com/0/10/10" })
    } as never,
    { task_gid: "10", text: "Please verify" }
  );

  assert.deepEqual(readToolJson(result), {
    comment: {
      story_gid: "11",
      task_gid: "10",
      created: true,
      task_permalink_url: "https://app.asana.com/0/10/10"
    }
  });
});

test("addCommentTool keeps success result when permalink lookup fails", async () => {
  const result = await addCommentTool(
    {
      addComment: async () => ({ gid: "11", resource_subtype: "comment_added" }),
      getTask: async () => {
        throw new Error("temporary lookup failure");
      }
    } as never,
    { task_gid: "10", text: "Please verify" }
  );

  assert.deepEqual(readToolJson(result), {
    comment: {
      story_gid: "11",
      task_gid: "10",
      created: true,
      task_permalink_url: null
    }
  });
});
