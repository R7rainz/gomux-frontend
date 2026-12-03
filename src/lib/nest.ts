/**
 * Move a doc's rendered headings one level down (h2 → h3, h3 → h4) and put the
 * doc's id in front of their ids, so the docs can share one page: "Packages" in
 * two docs becomes #architecture-packages and #contributing-packages.
 */
export function nestHeadings(html: string, docId: string): string {
  return html
    .replace(/(<h[23]\b[^>]*?\sid=")/g, (open) => `${open}${docId}-`)
    .replace(/<(\/?)h([23])(?=[\s>])/g, (_, slash, level) => `<${slash}h${Number(level) + 1}`);
}
