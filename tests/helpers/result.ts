export function readToolJson(result: {
  content: Array<{ type: string; text?: string }>;
}): unknown {
  const textEntry = result.content.find((entry) => entry.type === "text" && entry.text);

  if (!textEntry?.text) {
    throw new Error("Tool result did not include text content");
  }

  return JSON.parse(textEntry.text);
}
