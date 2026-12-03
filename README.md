# gomux website

The landing page and documentation for [gomux](https://github.com/R7rainz/gomux), live at **https://r7rainz.github.io/gomux-frontend/**. Built with [Astro](https://astro.build), TypeScript and MDX. It builds to plain static files and ships no framework to the browser. The interactive parts are small bundled TypeScript scripts: the detach demo in the hero, the comparison tabs, the "try the commands" shell, the command palette (Ctrl K or ⌘K), and the docs sidebar. The 3D layer behind the landing page loads three.js once the page has loaded.

## Run it

Needs Node 22.23 or newer.

```sh
git clone https://github.com/R7rainz/gomux-frontend
cd gomux-frontend
npm install
npm run dev       # http://localhost:4321, reloads as you edit
npm run build     # static site in dist/
npm run preview   # serve the built site
npm run check     # type-check .astro, .ts and content
npm test          # unit tests (the demo log's colours, inline code), with Node's own runner
```

Astro 7 runs `npm run dev` in the background; stop it with `npx astro dev stop`.

## Where things are

```
src/
  data/project.ts          every fact the site states: status, phases, gaps, measurements, commands,
                           the facts plate, who it's for, and the comparisons with other tools
  data/proofs.ts           the comparison terminals: recorded runs, and where each line comes from
  content.config.ts        the docs collection and its frontmatter schema
  content/docs/*.mdx       one file per doc; they all read as one long page
  pages/index.astro        the landing page: a list of sections
  pages/docs/index.astro   the docs: every doc in reading order, as one page
  pages/docs/[slug].astro  old /docs/<id>/ links, sent on to their section of that page
  layouts/                 BaseLayout (head, header, footer, motion) and DocsLayout (sidebar, page)
  components/landing/      one component per landing-page chapter or part; Depth is the 3D layer's host
  scripts/depth/           the 3D layer: index (renderer, camera, frame loop), world (the space the page
                           travels through), pane (the solid pane and its screens), view (page-to-scene
                           geometry), paint (textures from the tokens), and one file per chapter scene
  components/docs/         DocSection (one doc on the page) and the tables the docs embed
  components/              shared pieces: Logo, Status, CopyCommand, CommandPalette, ProofTerminals,
                           SiteHeader, SiteFooter
  lib/                     url (base path), docs (ordering, links into the page), search (the
                           palette's index), nest (headings under each doc), inline, logline
  styles/global.css        design tokens, the terminal theme and shared primitives
  assets/                  OpenMono, with its license (Gloock and Onest come from Fontsource)
```

## Keeping it true

[`CLAUDE.md`](https://github.com/R7rainz/gomux/blob/main/CLAUDE.md) in the gomux repo is the source of truth; this site describes it. When a gomux work item merges:

1. Update `src/data/project.ts`: the item's status, the phase, the commands table, and `asOf`. The landing page and the docs both read from it.
2. Update any docs page that describes the change. Pages for unbuilt features carry `status: planned` in their frontmatter, which prints a notice at the top; remove it once the feature ships.

A status means one thing everywhere: **shipped** is merged on `main`, **in review** is built on a branch, **under way** is a phase with some items shipped, and **planned** is not started.

## Deploying

Every push to `main` builds the site and publishes it to GitHub Pages, through `.github/workflows/deploy.yml`. Pages serves it under a sub-path, so the build sets it:

```sh
SITE_URL=https://r7rainz.github.io SITE_BASE=/gomux-frontend npm run build
```

Every internal link goes through `href()` in `src/lib/url.ts`, so it follows `SITE_BASE`. The output is plain static files, so any other host works too.

## Design

The site is quiet and precise: dark on the landing page, and light on warm cream paper for the docs, whatever the system prefers, with green kept for what is live. Headings are set in Gloock, text in Onest and terminal screens in OpenMono (built on Iosevka), all under the SIL Open Font License. Sizes and spacing come from a short set of tokens. The terminals share one muted ANSI theme; in the comparison they replay real recorded runs. Behind the landing page, one 3D layer (three.js) is a single space the page travels through as you scroll: a window of panes behind the hero that parts to let you in, sessions running in windows down either side, and the server holding them at the far end. Each chapter has its place along the way, and some carry their own scene beside the text: the sessions, the client and server as layers, and the roadmap as a road. Headings come in from that depth too. It loads after the page, draws only while something moves, and is left out on phones, with reduced motion and in the docs, where flat fallbacks show. At the foot of the page, a train with its windows lit crosses a night valley. Motion uses one easing curve, reveals each section's heading once, and stops for anyone who prefers less of it. `DESIGN.md` records the system.
