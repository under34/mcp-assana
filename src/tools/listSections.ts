import { AsanaClient } from "../clients/asanaClient.js";
import { ListSectionsInput } from "../schemas/listSections.js";
import { mapSection } from "../utils/mappers.js";

export async function listSectionsTool(
  asanaClient: AsanaClient,
  input: ListSectionsInput
): Promise<{
  content: Array<{ type: "text"; text: string }>;
}> {
  const sections = await asanaClient.listSections(input.project_gid);

  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(
          {
            project_gid: input.project_gid,
            sections: sections.map(mapSection)
          },
          null,
          2
        )
      }
    ]
  };
}
