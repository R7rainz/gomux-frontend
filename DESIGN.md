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

- **Quiet and precise.** Neutral tones, hairline borders, no glows or gradients that call attention to themselves. Depth comes from spacing, not decoration.
- **Typography carries the page.** Gloock for headings and sub-headings (`.subhead`), Onest for everything you read, OpenMono only inside terminals and commands.
- **Green means live.** The accent marks what is running or shipped now: the attached session in the demo, the current section in the docs, a passing request. It is not a brand colour for buttons or links.
- **Every claim can be checked.** Each landing section carries one real artefact (a terminal, a table, a timeline). The comparison terminals replay recorded runs, and say where every line comes from.

## Themes

- The landing page is dark (`data-theme="dark"`).
- The docs are always light (`data-theme="light"`), on warm cream paper that is easy on the eyes for long reading. They don't follow the system into dark.
- Both themes share every token name, so components never branch on the theme.
- Terminal screens are dark in both themes.

## Type and space

- **Sizes come from tokens only:** `--fs-display`, `--fs-h2`, `--fs-title`, `--fs-lead`, `--fs-read` (docs text), `--fs-body`, `--fs-small`, `--fs-meta`, `--fs-micro`, and `--fs-term` for terminals and code. A miniature (the split-panes drawing) may use its own pixel sizes.
- **Spacing has four steps:** `--space-section` between sections, `--space-block` between large blocks and between docs, `--space-head` under a section heading, `--col-gap` between columns.
- Sections are separated by a hairline. Text columns stay near 40rem in the docs and 35rem for ledes.
- Radius: `--radius` (12px) for panels and screens, 7–9px for controls.

## Terminals

Every terminal uses the same muted ANSI theme (`--t-*` tokens and `.t-*` classes): a green prompt, blue paths, dim comments, red for failures and green for success. A terminal is a plain dark screen with a 1px border and, at most, one soft shadow. There are no drawn title bars or window lights; a caption under the screen says what it shows.

## The docs

All docs read as one long page (`/docs/`), in the sidebar's order. Each doc is a section; its headings sit one level under its title, with ids prefixed by the doc's id (`#architecture-packages`). The sidebar marks the doc and section being read. Old `/docs/<id>/` links redirect to their section, heading included.

## Motion

- One curve (`--ease`, an ease-out) and three durations: `--fast` 180ms for hovers, `--mid` 380ms for state, `--slow` 900ms for entrances.
- Each section's heading reveals once as it scrolls in; nothing else does. The comparison terminals type their sessions once when first seen, with a button to play them again.
- The landing page scrolls with Lenis, kept on purpose for its smoothness. Pages cross-fade with view transitions.
- `prefers-reduced-motion` turns all of it off: no smooth scroll, no reveals, no scrolling backdrop, terminals show the finished session, and the train parks mid-valley.

## Illustration

There are only two pictures, both faint:

- **Behind the hero,** a window of five panes whose made-up output scrolls upward at low opacity, masked away from the headline.
- **At the foot of the landing page,** a night valley in the page's own greys (the `--valley-*` tokens), with a few lamp-coloured village lights and a train of lit windows crossing every 70 seconds. It stays at the maintainer's request.

Anything else that looks like an illustration (3D scenes, themed worlds, mascots) is out; see the brand commitments in `PRODUCT.md`.

## Wording

- No labels above headings, no decorative dots, no "·"-joined meta lines.
- Say each fact once, where it belongs; say planned things are planned.
- Avoid "not X, but Y" framing; state what is true.
