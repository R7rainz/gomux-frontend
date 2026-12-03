import { render } from "astro:content";
import { docHref, getDocs, sectionHref } from "./docs";
import { href } from "./url";
import { repo } from "../data/project";

export type SearchItem = {
  title: string;
  detail: string;
  /** A URL to open, or "action:<name>" for something the palette does itself. */
  url: string;
  group: "Home" | "Docs" | "Section" | "Action";
};

let index: Promise<SearchItem[]> | undefined;

/** Everything the command palette can find. Built once per build. */
export function getSearchIndex(): Promise<SearchItem[]> {
  return (index ??= build());
}

async function build(): Promise<SearchItem[]> {
  const home = (id: string, title: string, detail: string): SearchItem => ({
    group: "Home",
    title,
    detail,
    url: href(`/#${id}`),
  });
  const items: SearchItem[] = [
    home("why", "Why another multiplexer?", "What gomux is for"),
    home("who", "Who it's for", "And when to pick something else"),
    home("alternatives", "gomux, tmux, zellij and herdr", "How it compares"),
    home("try", "Try the commands", "A simulated terminal"),
    home("how", "How it works", "Server, client and protocol"),
    home("status", "Where it stands", "The roadmap and what's shipped"),
    { group: "Action", title: "Copy the install command", detail: "go install …/cmd/gomux@latest", url: "action:copy-install" },
    { group: "Action", title: "Open the GitHub repository", detail: repo.replace("https://", ""), url: repo },
  ];
  for (const doc of await getDocs()) {
    items.push({ group: "Docs", title: doc.data.title, detail: doc.data.description, url: docHref(doc) });
    const { headings } = await render(doc);
    for (const h of headings.filter((h) => h.depth === 2)) {
      items.push({ group: "Section", title: h.text, detail: doc.data.title, url: sectionHref(doc, h.slug) });
    }
  }
  return items;
}
