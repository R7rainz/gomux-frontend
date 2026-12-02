---
name: gomux
description: Quiet and precise. One neutral palette in two themes, a serif for headings, Inter for reading, and terminals in one muted theme.
colors:
  dark-bg: "#0c0d0f"
  dark-bg-2: "#111215"
  dark-panel: "#16171a"
  dark-text: "#ededef"
  dark-text-2: "#a0a1a8"
  dark-text-3: "#74757c"
  dark-accent: "#8fcf9b"
  light-bg: "#fcfcfb"
  light-bg-2: "#f6f6f4"
  light-text: "#17181b"
  light-text-2: "#55575e"
  light-text-3: "#85878d"
  light-accent: "#2e7a46"
  terminal-fg: "#d9dbe0"
  terminal-dim: "#6c707a"
  terminal-blue: "#8db4ea"
  terminal-green: "#95cc9f"
  terminal-yellow: "#e3c88e"
  terminal-red: "#ec9c92"
  terminal-magenta: "#c6a5ea"
  terminal-cyan: "#8ccfd6"
  lamp: "#ecd9a6"
typography:
  display:
    fontFamily: "Newsreader Variable, Iowan Old Style, Georgia, serif"
    fontSize: "clamp(2.9rem, 1.9rem + 4.2vw, 5.4rem)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Newsreader Variable, Iowan Old Style, Georgia, serif"
    fontSize: "clamp(2.1rem, 1.6rem + 1.9vw, 3.2rem)"
    fontWeight: 400
  title:
    fontFamily: "Inter Variable, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 600
  body:
    fontFamily: "Inter Variable, system-ui, sans-serif"
    fontSize: "1rem"
    lineHeight: 1.65
    letterSpacing: "-0.006em"
  terminal:
    fontFamily: "OpenMono, ui-monospace, monospace"
    fontSize: "13px"
    lineHeight: 1.7
---

# gomux site design

The tokens live in `src/styles/global.css`; this file says how they are meant to be used.

## Principles

- **Quiet and precise.** Neutral greys, hairline borders, no gradients that call attention to themselves. Depth comes from faint light and spacing, not decoration.
- **Typography carries the page.** Newsreader (regular weight, tight tracking) for headings and the few large statements; Inter for everything you read; OpenMono only inside terminals and commands.
- **Green means live.** The accent marks what is running or shipped now: status dots, the current section in the docs, a passing test. It is not a brand colour for buttons or links.
- **Minimal, not empty.** Each landing section carries one real artefact (a terminal, a table, a timeline), drawn with care.

## Themes

- The landing page is dark (`data-theme="dark"`).
- The docs are light and follow the system into dark (`data-theme="auto"`).
- Both themes share every token name, so components never branch on the theme.

## Terminals

Every terminal on the site uses the same muted ANSI theme (`--t-*` tokens and the `.t-*` classes): blue paths, a green prompt, dim timestamps, status codes coloured by class. Windows have a thin bar with three neutral lights and a centred title, a 1px inner highlight and one soft shadow. Screens are always dark, in both themes.

## Shape and space

- Radius: 12px for panels and windows, 9–11px for controls, 6–8px for small chips. No pills except status badges and the hero's news link.
- Sections are separated by a hairline and generous padding (`clamp(88px, 11vw, 150px)`).
- Text columns stay near 40rem in the docs and 35rem for ledes.

## Motion

- One curve (`--ease`, an ease-out) and three durations: `--fast` 180ms for hovers, `--mid` 380ms for state, `--slow` 900ms for entrances.
- Sections reveal once as they scroll in, staggered 70ms per item. Nothing loops in the foreground except the hero demo's log.
- The landing page scrolls with Lenis. Pages cross-fade with view transitions.
- `prefers-reduced-motion` turns all of it off: no smooth scroll, no reveals, no scrolling backdrop, and the train parks mid-valley.

## Illustration

There are only two pictures, both faint:

- **Behind the hero,** a window of five panes whose made-up output scrolls upward at 5.5% opacity, masked away from the headline.
- **At the foot of the landing page,** a night valley in the page's own greys, with a few lamp-coloured village lights and a train of lit windows crossing every 70 seconds.

Anything else that looks like an illustration (3D scenes, themed worlds, mascots) is out; see the brand commitments in `PRODUCT.md`.
