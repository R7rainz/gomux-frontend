---
name: gomux
description: Quiet and precise. Dark for the landing page, warm cream for the docs, Gloock for headings, Onest for reading, and terminals in one muted theme.
colors:
  dark-bg: "#0c0d0f"
  dark-bg-2: "#111215"
  dark-panel: "#16171a"
  dark-text: "#ededef"
  dark-text-2: "#a0a1a8"
  dark-text-3: "#84858c"
  dark-accent: "#8fcf9b"
  light-bg: "#f8f5ee"
  light-bg-2: "#f1ede3"
  light-panel: "#fbf9f4"
  light-text: "#1d1b17"
  light-text-2: "#57534b"
  light-text-3: "#6f6a60"
  light-accent: "#2e7a46"
  terminal-fg: "#d9dbe0"
  terminal-dim: "#80848e"
  terminal-blue: "#8db4ea"
  terminal-green: "#95cc9f"
  terminal-yellow: "#e3c88e"
  terminal-red: "#ec9c92"
  terminal-magenta: "#c6a5ea"
  terminal-cyan: "#8ccfd6"
  lamp: "#ecd9a6"
typography:
  display:
    fontFamily: "Gloock, Iowan Old Style, Georgia, serif"
    fontSize: "clamp(2.75rem, 1.6rem + 3.6vw, 4.5rem)"
    fontWeight: 400
    lineHeight: 1.04
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Gloock, Iowan Old Style, Georgia, serif"
    fontSize: "clamp(2rem, 1.55rem + 1.5vw, 2.75rem)"
    fontWeight: 400
    lineHeight: 1.08
  title:
    fontFamily: "Gloock, Iowan Old Style, Georgia, serif"
    fontSize: "1.5rem"
    fontWeight: 400
    lineHeight: 1.25
  body:
    fontFamily: "Onest Variable, system-ui, sans-serif"
    fontSize: "1rem"
    lineHeight: 1.65
  reading:
    fontFamily: "Onest Variable, system-ui, sans-serif"
    fontSize: "1.0625rem"
    lineHeight: 1.75
  terminal:
    fontFamily: "OpenMono, ui-monospace, monospace"
    fontSize: "13.5px"
    lineHeight: 1.65
---

# gomux site design

The tokens live in `src/styles/global.css`; this file says how they are meant to be used.

## Principles

- **Quiet and precise.** Neutral tones, hairline borders, no glows or gradients that call attention to themselves. Depth comes from spacing and from the one 3D space behind the landing page, never from decoration on the content.
- **Typography carries the page.** Gloock for headings and sub-headings (`.subhead`), Onest for everything you read, OpenMono only inside terminals and commands.
- **Green means live.** The accent marks what is running or shipped now: the attached session in the demo, the current section in the docs, a passing request. It is not a brand colour for buttons or links.
- **Every claim can be checked.** Each landing section carries one real artefact (a terminal, a table, a timeline). The comparison terminals replay recorded runs, and say where every line comes from.

## Themes

- The landing page is dark (`data-theme="dark"`).
- The docs are always light (`data-theme="light"`), on warm cream paper that is easy on the eyes for long reading. They don't follow the system into dark.
- Both themes share every token name, so components never branch on the theme.
- Terminal screens are dark in both themes.

## Type and space

- **Sizes come from tokens only:** `--fs-display`, `--fs-h2`, `--fs-h3` (a part's title inside a chapter), `--fs-title`, `--fs-lead`, `--fs-read` (docs text), `--fs-body`, `--fs-small`, `--fs-meta`, `--fs-micro`, and `--fs-term` for terminals and code. A miniature (the split-panes drawing) may use its own pixel sizes.
- **Spacing has four steps:** `--space-section` between sections, `--space-block` between large blocks and between docs, `--space-head` under a section heading, `--col-gap` between columns.
- The landing page is seven chapters: the hero (with the session demo as its stage), Why (with who it's for), the alternatives, A pane is your terminal (with the split panes and the shell to try), How it works (with the numbers), Where it stands (with how it's built), and Follow along. A part inside a chapter is a `.part` with a `.part-title`, not a section of its own.
- Sections are separated by a hairline. Text columns stay near 40rem in the docs and 35rem for ledes.
- `--opaque` is the ink for CSS masks only; it is never painted.
- Radius: `--radius` (12px) for panels and screens, 7–9px for controls.

## Terminals

Every terminal uses the same muted ANSI theme (`--t-*` tokens and `.t-*` classes): a green prompt, blue paths, dim comments, red for failures and green for success. A terminal is a plain dark screen with a 1px border and, at most, one soft shadow. There are no drawn title bars or window lights; a caption under the screen says what it shows.

## The docs

All docs read as one long page (`/docs/`), in the sidebar's order. Each doc is a section; its headings sit one level under its title, with ids prefixed by the doc's id (`#architecture-packages`). The sidebar marks the doc and section being read. Old `/docs/<id>/` links redirect to their section, heading included.

## Motion

- One curve (`--ease`, an ease-out) and three durations: `--fast` 180ms for hovers, `--mid` 380ms for state, `--slow` 900ms for entrances.
- Each section's heading reveals once as it scrolls in. On screens 48rem and wider, with motion allowed and in browsers with scroll-driven animations, headings and the blocks marked `data-reveal` travel through depth instead (`global.css`): each comes from far off and slightly blurred as it scrolls in, is sharp by the time it is read, and passes towards you once it is under the header. They use the 3D camera's perspective (`--focal`), and the headline's two lines come out of the depth on arrival. The comparison terminals type their sessions once when first seen, with a button to play them again.
- The landing page scrolls with Lenis, kept on purpose for its smoothness. Pages cross-fade with view transitions.
- **Scroll drives two things.** The pin: in How it works the stack holds still beside the three stations while they pass. And the travel through depth: the 3D camera and, on wide screens, the headings. Nothing else pins or scrubs.
- `prefers-reduced-motion` turns all of it off: no smooth scroll, no reveals, no 3D, terminals show the finished session, and the train parks mid-valley.

## The 3D layer

The maintainer asked for 3D behind the landing page on 3 December 2026, with the theme kept, and the same evening chose one continuous space (`PRODUCT.md`). It is one fixed WebGL canvas behind the content (`Depth.astro`, `src/scripts/depth/`), with three.js pinned to an exact version.

- **One space the page travels through** (`world.ts`). Each chapter has a place along one axis; as you read, the camera lingers, and as a chapter ends it glides on to the next place.
  - The hero stands in front of a gomux window of five panes and a status bar. As you scroll, its panes part and turn aside, and you pass through.
  - Beyond it, sessions keep running in windows down either side, turned in towards you.
  - At the far end stands the server, listing its sessions as `gomux ls` would, with its sessions around it. As the page ends, the space falls dark and the valley is left on its own.
- **The chapters' scenes** stay beside their text, anchored to an empty `.scene-slot` in the layout, and ride with the camera:
  - Why: the demo's three sessions (api, web, notes) as their windows, stacked, parting as you read;
  - How it works: your terminal, the client and the server as three layers, the one being read lifting forward;
  - Where it stands: the phases as tiles on a road, shipped ones in green, the phase being read nearest.
- **One material** (`pane.ts`): a thin dark slab with a hairline edge, its glass front showing a screen painted from the tokens (gomux's own status bar: the session in green, then its windows). The only light is a soft, dim room light (three.js's `RoomEnvironment`), so edges and glass catch a little of it as the camera moves. Screens are dim, more so behind the headline. No glow, no bloom.
- **The pointer** moves the camera a little round the page's plane, and the headings lean the other way, a little less, so the space shows its depth.
- **Cheap:** it loads after the page (`load`, then a dynamic import), caps the pixel ratio at 1.5, fogs out what is far, and draws only when something moves: a scroll, a resize, the pointer, or a scene easing into place. Parked, it draws nothing.
- **Who gets it:** screens 48rem and wider, without reduced motion or Save-Data, with WebGL. Everyone else gets the flat page: the hero keeps its faint text backdrop, and the How it works stack is a still (`public/how-it-works-stack.webp`, captured from the 3D scene; re-capture it if that scene changes). The docs have no 3D.

## Illustration

The only drawing is at the foot of the landing page: a night valley in the page's own greys (the `--valley-*` tokens), with a few lamp-coloured village lights and a train of lit windows crossing every 70 seconds. It stays at the maintainer's request. Themed worlds and mascots are out; see the brand commitments in `PRODUCT.md`.

## Hallmark

The site is checked with Hallmark as an audit. Its stamp is the first lines of `global.css`, with these standing waivers: 80 (the valley), 24b (the site's older off-scale paddings), 26b (the palette's list items have no pressed or disabled state), 39b (compact 36–40px header controls) and 59 (the session demo sits right under the hero). Gate 34 reports each layout alone; both import `global.css`, which clips `html` and `body`. F8 (two scroll patterns on one page) is answered: the travel through depth was asked for, and the window still splits in A pane is your terminal.

## Wording

- No labels above headings, no decorative dots, no "·"-joined meta lines.
- Say each fact once, where it belongs; say planned things are planned.
- Avoid "not X, but Y" framing; state what is true.
