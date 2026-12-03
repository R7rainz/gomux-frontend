import { getCollection, type CollectionEntry } from "astro:content";
import { docGroups } from "../content.config";
import { href } from "./url";

export type Doc = CollectionEntry<"docs">;

/** The docs are one long page: each doc is a section on it, and its headings are anchors under that. */
export const docHref = (doc: Doc) => href(`/docs/#${doc.id}`);
export const sectionHref = (doc: Doc, slug: string) => href(`/docs/#${doc.id}-${slug}`);

/** All doc pages in reading order: by group, then by order inside the group. */
export async function getDocs(): Promise<Doc[]> {
  const docs = await getCollection("docs");
  const rank = (d: Doc) => docGroups.indexOf(d.data.group) * 100 + d.data.order;
  return docs.sort((a, b) => rank(a) - rank(b));
}
