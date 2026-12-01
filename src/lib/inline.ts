const entities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };

/**
 * Render the hand-written strings in src/data: escape HTML, then turn
 * `backticks` into <code>. Use with set:html.
 */
export function inline(text: string): string {
  return text.replace(/[&<>"]/g, (c) => entities[c]!).replace(/`([^`]+)`/g, "<code>$1</code>");
}
