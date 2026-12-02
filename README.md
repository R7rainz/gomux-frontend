# gomux website

The landing page and documentation for [gomux](https://github.com/R7rainz/gomux), live at **https://r7rainz.github.io/gomux-frontend/**. Built with [Astro](https://astro.build), TypeScript and MDX. It builds to plain static files and ships no framework to the browser. The interactive parts are small bundled TypeScript scripts: the detach demo in the hero, the comparison tabs, the "try the commands" shell, the command palette (Ctrl K or ⌘K), and the docs sidebar.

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
npm test          # unit tests (the paper simulation), with Node's own runner
```

Astro 7 runs `npm run dev` in the background; stop it with `npx astro dev stop`.

## Where things are

```
src/
  data/project.ts          every fact the site states: status, phases, gaps, measurements, commands,
                           the facts plate, who it's for, and the comparisons with other tools
  content.config.ts        the docs collection and its frontmatter schema
  content/docs/*.mdx       one file per docs page
  pages/index.astro        the landing page: a list of sections
  pages/docs/[slug].astro  renders each docs page
  layouts/                 BaseLayout (head, header, footer) and DocsLayout (sidebar, sheet)
  components/landing/      one component per landing-page section
  components/docs/         tables the docs pages embed, fed from src/data
  components/              shared pieces: Logo, Rail, Slip, Status, CopyCommand, CommandPalette,
                           SiteHeader, SiteFooter
  lib/                     url (base path), docs (ordering), search (the palette's index), inline
  styles/global.css        design tokens and shared primitives
  assets/                  fonts (with their licenses) and the brushed-steel texture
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

The site is styled as a kitchen pass: sessions are order tickets on a steel rail, which stay up while the cook steps away. Steel for the ground and rails, thermal paper for tickets and the docs sheet, black print, and one red for what is happening now. Headings and text are set in Archivo, ticket print in Departure Mono, and terminal screens in OpenMono (built on Iosevka), all self-hosted under the SIL Open Font License. `DESIGN.md` records the system.
