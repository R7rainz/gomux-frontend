---
name: gomux
description: A kitchen pass for a terminal multiplexer. Steel rails, thermal-paper tickets, black print, one ribbon red.
colors:
  ribbon-red: "#be1622"
  ribbon-red-pressed: "#a5121d"
  red-on-ground: "#b3141f"
  steel-ground: "#e9ecee"
  steel-ground-2: "#dde1e4"
  steel-line: "#b9c0c5"
  steel-text: "#15181b"
  steel-text-2: "#444b52"
  rail-hi: "#fbfcfc"
  rail-mid: "#b8bfc5"
  rail-lo: "#858d94"
  rail-text: "#121518"
  thermal-paper: "#fdfdfb"
  paper-line: "#d9dcdf"
  print-black: "#141414"
  print-grey: "#4d535a"
  sheen: "rgba(255, 255, 255, 0.6)"
  screen: "#101315"
  screen-line: "#23292e"
  screen-bar: "#1b2024"
  screen-text: "#d7dde1"
  screen-dim: "#8b959d"
  screen-warn: "#ffb14d"
typography:
  display:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "clamp(2.9rem, 1.7rem + 4.8vw, 5.75rem)"
    fontWeight: 800
    lineHeight: 0.92
    letterSpacing: "-0.015em"
    fontVariation: "'wdth' 62"
  headline:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "clamp(2.1rem, 1.5rem + 2.6vw, 3.5rem)"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 66"
  title:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.3rem"
    fontWeight: 750
    lineHeight: 1.25
    fontVariation: "'wdth' 82"
  body:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  lede:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "clamp(1.1rem, 1rem + 0.4vw, 1.3rem)"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.8rem"
    fontWeight: 700
    letterSpacing: "0.04em"
    fontVariation: "'wdth' 85"
  print:
    fontFamily: "Departure Mono, ui-monospace, SF Mono, Menlo, Consolas, monospace"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.55
  status-mark:
    fontFamily: "Departure Mono, ui-monospace, SF Mono, Menlo, Consolas, monospace"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: "0.03em"
  code:
    fontFamily: "ui-monospace, SF Mono, Menlo, Consolas, Liberation Mono, monospace"
    fontSize: "0.9rem"
    fontWeight: 400
    lineHeight: 1.55
rounded:
  print: "2px"
  sheet: "3px"
  screen: "6px"
spacing:
  gutter: "clamp(16px, 4vw, 40px)"
  wrap: "1240px"
  section: "clamp(64px, 9vw, 128px)"
  section-head: "clamp(36px, 5vw, 64px)"
  slip: "16px 14px"
  tooth: "7px"
components:
  button-primary:
    backgroundColor: "{colors.ribbon-red}"
    textColor: "#ffffff"
    typography: "{typography.title}"
    rounded: "{rounded.print}"
    padding: "0 22px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.ribbon-red-pressed}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.steel-text}"
    rounded: "{rounded.print}"
    padding: "0 22px"
    height: "48px"
  button-control:
    backgroundColor: "{colors.steel-text}"
    textColor: "{colors.steel-ground}"
    typography: "{typography.print}"
    rounded: "{rounded.print}"
    padding: "0 16px"
    height: "44px"
  slip:
    backgroundColor: "{colors.thermal-paper}"
    textColor: "{colors.print-black}"
    typography: "{typography.print}"
    padding: "{spacing.slip}"
  copy-command:
    backgroundColor: "{colors.thermal-paper}"
    textColor: "{colors.print-black}"
    typography: "{typography.print}"
    padding: "13px 14px 12px"
  status-mark:
    textColor: "{colors.steel-text}"
    typography: "{typography.status-mark}"
  status-mark-now:
    textColor: "{colors.red-on-ground}"
    typography: "{typography.status-mark}"
  status-mark-planned:
    textColor: "{colors.steel-text-2}"
    typography: "{typography.status-mark}"
  rail-nav:
    backgroundColor: "{colors.rail-mid}"
    textColor: "{colors.rail-text}"
    height: "60px"
  code-block:
    backgroundColor: "{colors.screen}"
    textColor: "{colors.screen-text}"
    typography: "{typography.code}"
    rounded: "{rounded.sheet}"
    padding: "16px 18px"
---

# Design System: gomux

## Overview

**Creative North Star: "The Kitchen Pass"**

Sessions are order tickets clipped to a steel rail. They stay on the rail while the cook steps away, and the expo reads the whole rail at a glance. The page is the pass: a brushed stainless ground, steel rails that carry navigation and tickets, thermal-paper slips with serrated tear edges printed in black, and one ribbon red reserved for what is happening now. It refuses the category default of a dark page, a fake terminal window and neon green text; the one dark terminal on the site is a screen sitting under the rail, not the page itself.

Density is a working kitchen's: tight mono print on paper, plain readable prose on steel, generous section breathing room between stations. Every claim on paper traces to a brief or a CLAUDE.md section, and every status mark means one thing everywhere it is printed.

Dark scheme is the same pass after close. The steel goes dark and the paper stays paper-bright.

**Key Characteristics:**
- Two materials only: steel (ground, rails, chrome) and paper (tickets, receipts, the docs sheet, the copy strip).
- Paper re-scopes the text tokens, so anything set on it prints in ink.
- Archivo condensed and heavy for headings, normal width for reading; Departure Mono for everything printed on a ticket.
- Red is ink with a job: the primary action, live status marks, and the current-page marker.
- Status reads like a kitchen-printer modifier: `** IN REVIEW · ITEM 012 **`.

## Colors

Cool brushed-steel greys, one warm paper white, near-black print, and a single printer red.

### Primary
- **Ribbon Red** (`ribbon-red`): the one printer red. Fills the primary button, prints the PRE-ALPHA tag on the masthead ticket, marks a copied command, flags a detached ticket's state, and is the text-selection background. Pressed and hovered it deepens to **Ribbon Red Pressed** (`ribbon-red-pressed`).
- **Red on Ground** (`red-on-ground`): the same red tuned for steel. Used for status marks that are happening now (in review, underway), the focus ring, the docs sidebar's current page, and release callouts on the roadmap. In the dark scheme it lifts to `#ff7a7d` to hold contrast on dark steel; on paper it resolves back to Ribbon Red.

### Neutral
- **Steel Ground** (`steel-ground`) with **Steel Ground 2** (`steel-ground-2`): the counter. The page background carries the brushed-stainless texture (`src/assets/textures/brushed.svg`, horizontally stretched noise at 7% alpha); Ground 2 fills recessed stations and the mobile docs toggle. Dark: `#16191c` / `#1e2226`.
- **Steel Line** (`steel-line`): section dividers, table rules, the docs sidebar's resting edge, the empty-slot outline in the demo. Dark: `#353c43`.
- **Steel Text** (`steel-text`) and **Steel Text 2** (`steel-text-2`): reading text and secondary copy on steel. Dark: `#e8ebed` / `#a9b2b9`.
- **Rail Hi / Mid / Lo** (`rail-hi`, `rail-mid`, `rail-lo`) with **Rail Text** (`rail-text`): the three stops of a bevelled steel channel, used only by rails (the sticky top rail, and the ticket rails in the hero and in "Built in the open", which have a dark slot along the underside and end caps). Dark: `#59626a` / `#3d444a` / `#24292d`, text `#eef1f3`.
- **Thermal Paper** (`thermal-paper`) with **Paper Line** (`paper-line`): tickets, receipts, the copy strip, the docs sheet, the masthead ticket. Dark: `#f3f2ec` / `#d3d3cc` (still bright; paper never goes dark).
- **Print Black** (`print-black`) and **Print Grey** (`print-grey`): ink on paper. Not redefined in dark.

### Tertiary
- **Sheen** (`sheen`): a cool, light radial wash at the top of the hero and the closing section, light catching the steel. Dark: `rgba(170, 186, 200, 0.08)`. Never a fill for any element, and never warm: the world's palette is cool steel, white paper and one red.
- **Screen family** (`screen`, `screen-line`, `screen-bar`, `screen-text`, `screen-dim`, `screen-warn`): the terminal client in the hero demo and every code block. `screen-warn` amber marks output that happened while detached, inside the screen only. Dark `screen`: `#0b0d0f`.

### Named Rules
**The One Ribbon Rule.** Red is ink with a job: the single primary action, a status that is happening now, focus, and the current location. Shipped status prints black, planned prints grey. If red marks something settled, it is wrong.

**The Paper Re-scope Rule.** Anything on paper takes the `.paper` primitive, which rebinds text, secondary text, line and red-on-ground to the print tokens. Components never hard-code ink colors to sit on paper.

## Typography

**Display Font:** Archivo variable (weight 100–900, width 62–125%), with system-ui fallback
**Body Font:** Archivo at normal width
**Label/Mono Font:** Departure Mono for ticket print, status marks and commands; OpenMono, the maintainer's terminal font, for text on a terminal screen (the hero demo, the shell, code blocks), through `--term`; the system monospace stack for inline code

**Character:** A heavy, narrow grotesque shouting the order across the pass, over a pixel-cut printer mono that reads like it came out of the ticket machine. The width axis does the work a second display face would.

### Hierarchy
- **Display** (800, width 62%, `clamp(2.9rem → 5.75rem)`, line-height 0.92): the hero headline and the docs page title (docs caps at `4.25rem`).
- **Headline** (800, width 66%, `clamp(2.1rem → 3.5rem)`, line-height 0.98): section headings on the landing page; docs h2 at `clamp(1.9rem → 2.5rem)`.
- **Title** (750, width 82%, 1.3rem, line-height 1.25): h3, ticket line items, station titles.
- **Body** (400, 1.0625rem, line-height 1.6): reading text. Prose holds a 38rem measure; the hero lede holds 34rem at `clamp(1.1rem → 1.3rem)`.
- **Label** (700, width 85%, 0.8rem, +0.04em, uppercase): table headers and docs sidebar group names. Navigation and buttons sit between label and body at width 85–88%, weight 600–700.
- **Print** (Departure Mono, 13px, line-height 1.55): everything on a slip. Ticket headers at 11px, ticket names at 26px, receipt detail at 12px.
- **Status Mark** (Departure Mono, 12px, +0.03em, uppercase, wrapped in `** … **`).

### Named Rules
**The Width-Axis Rule.** Hierarchy in Archivo comes from width as much as size: the bigger the heading, the narrower it gets (62% display, 66% headline, 82% title, 85–88% for UI). Reading text stays at 100%.

**The Printer Rule.** Departure Mono is for what the printer prints: tickets, receipts, status marks, commands, small machine metadata. It never sets prose or headings.

## Layout

A single centered wrap (1240px max) with a fluid gutter (`clamp(16px, 4vw, 40px)`). Landing sections stack with `clamp(64px, 9vw, 128px)` vertical padding and a 1px steel rule between them. A section head is a two-column grid (5fr heading : 6fr point, aligned to the bottom) that collapses to one column at 860px. Content sections reuse the same 5:6 split with a paper slip on the right (the order, the check). The hero splits 1 : 1.08 (copy left, rail of tickets and terminal right) and stacks at 960px.

Docs: a 248px sticky sidebar beside a paper sheet; under 900px the sidebar becomes a collapsible toggle above the sheet. Prose inside the sheet keeps a 38rem measure; tables and code may use the full sheet and scroll sideways rather than widen the page.

The top rail is sticky at 60px; scroll padding is 88px so anchors land below it. Every section and ticket carries an id so it can be deep-linked.

## Elevation & Depth

Depth is physical and soft: paper casts a short, close shadow onto steel; steel has bevels, not shadows. Slips use a CSS `filter: drop-shadow` so the shadow follows the serrated edge. Hover lifts by one pixel and deepens the shadow; press drops the shadow entirely.

### Shadow Vocabulary
- **Rest** (`box-shadow: 0 1px 1px rgba(20,24,28,.08), 0 6px 14px -4px rgba(20,24,28,.22)`): paper on steel at rest (copy strip, docs sheet, masthead ticket, primary button, the current roadmap phase).
- **Lift** (`box-shadow: 0 2px 2px rgba(20,24,28,.08), 0 14px 26px -8px rgba(20,24,28,.32)`): hovered buttons and the demo terminal.
- **Paper Drop** (`filter: drop-shadow(0 1px 1px rgba(20,24,28,.12)) drop-shadow(0 9px 12px rgba(20,24,28,.2))`): serrated slips.
- **Paper Lift** (`--paper-lift`: `drop-shadow(0 2px 2px rgba(20,24,28,.1)) drop-shadow(0 18px 22px rgba(20,24,28,.24))`): a slip under the pointer, lifted toward you. Dark: `0 2px 2px rgba(0,0,0,.45)`, `0 20px 26px rgba(0,0,0,.6)`.
- **Rail Lip** (`box-shadow: 0 1px 0 rgba(0,0,0,.25), 0 6px 12px -8px rgba(0,0,0,.5)`): under the sticky top rail only.

Dark versions of rest, lift and paper drop use black at 0.4–0.75 alpha.

### Named Rules
**The Paper Casts, Steel Bevels Rule.** Only paper and the terminal screen cast shadows. Steel shows depth through its three-stop rail gradient.

## Shapes

Corners are nearly square: 2px for printed controls (buttons, demo controls), 3px for sheets, notices, inline code and code blocks, 6px only for the terminal screen. Paper slips have no radius; their bottom edge is a serrated tear made with a conic-gradient mask (tooth depth 7px by default, 9px on larger receipts). Dashed 1px rules divide content printed on paper (receipt rows, the docs title row and pager, notices and blockquotes), the way a ticket printer draws a line; solid rules belong to steel. A 2px solid rule under table headers and above the roadmap acts as a heavy print bar.

## Components

### Buttons
Pressed into the counter, quick and solid.
- **Shape:** nearly square (2px), 48px tall, 22px horizontal padding, icon gap 10px with 20px icons.
- **Primary:** ribbon red with white text, Archivo 700 at width 85%, rest shadow. One per view.
- **Hover / Active:** hover deepens to Ribbon Red Pressed, lifts 1px and takes the lift shadow; active drops 1px and loses the shadow. 0.2s on `cubic-bezier(0.16, 1, 0.3, 1)`.
- **Ghost:** transparent with a 1.5px inset outline in the current text color; hover adds a 7% text-color wash.
- **Demo control:** steel-text fill with ground-colored Departure Mono 14px, 44px tall, for the hero's detach and attach controls.

### Slip (signature)
A strip of thermal paper with a serrated tear-off bottom. Tickets, orders and the check are all slips. Departure Mono 13px in print black, 16px/14px padding plus the tooth, paper-drop shadow, dashed `hr` at 45% opacity. Session tickets hang from the rail and settle with a short swing (1.4s, staggered 80ms).

Slips behave like paper. A hung slip is a damped pendulum on its bearing (stiffness 55/s², damping 3.2/s, at most 10°): a mouse brushing across pushes it the way the pointer moved, a tap knocks it from the side tapped, and it settles within about two seconds. While it swings, the edge turning away shades by up to 14%. The swing uses the `rotate` property, so it composes with the settle animation's `transform`. On desktop with motion allowed, every hung slip (the hero's three session tickets and the four stubs in "Built in the open") is drawn as real paper in WebGL (`src/lib/paper3d.ts`, three.js, loaded only then): each is a cloth sheet held along its top edge by the rail (`src/lib/cloth.ts`, a 12×20 particle grid that springs back to flat), printed from its live HTML slip, links underlined and code tinted, and reprinted whenever that slip changes. A draft keeps it gently moving by default (650 px/s², strongest at the free bottom edge, each sheet out of step with its neighbours), and it only renders while on screen. A pointer brushing past bends and flutters it harder, and faces turned from the light (top left) shade. It casts no shadow. The HTML slips stay underneath, see-through, for screen readers and links. The HTML tickets stay in place, see-through, for screen readers, and are the fallback without WebGL. A slip resting on the counter dips up to 3° where the mouse presses it, then springs back over 0.7s with a slight overshoot. Any slip under the pointer lifts to the softer, farther `paper-lift` shadow. With reduced motion, none of this runs. A `hung` slip sits in front of its rail with a steel bearing (a 14px radial-gradient ball) gripping its top edge, and the rail's shadow falls across the top 12px of the paper. A `print` slip feeds out in 16 steps over 1.3s when it scrolls into view, the way a ticket printer advances line by line; it is visible by default, and only a slip still below the fold is held back.

### Rail
`Rail.astro`: a 24px steel extrusion lit from above (rail-hi → rail-mid → rail-lo → rail-mid → rail-lo), with a dark slot along its underside where bearings run, 9px end caps, and an inset top highlight. Hung slips sit 2px below its top edge. Under 900px the "Built in the open" rail is removed and its stubs stack as plain slips.

### Logo
`Logo.astro` and `public/favicon.svg`: an order ticket hung from a rail by its bearing, split into three outlined panes, the active pane printed red; the wordmark is "gomux" in Departure Mono 22px, always lowercase. On hover or focus of its link, focus walks the panes (left, top-right, bottom-right) in 0.6s steps. It appears on the masthead tab, and without the wordmark in the footer.

### Command Palette
`CommandPalette.astro`: a native `<dialog>` on paper, opened with Ctrl K / ⌘K, "/", or the Search button on the top rail. A text field with a drawn magnifier, then results (title, detail, group in mono caps); the selected row is tinted and marked with a red bearing dot. Matching is subsequence scoring (runs and word starts score higher), as CLAUDE.md §6.11 describes for gomux's own palette. The backdrop is 50% near-black, unblurred.

### Tabs
The comparison tabs are mono-set buttons on steel (ground-2 fill, steel line); the selected tab inverts to text on ground. Arrow keys, Home and End move between them. Without JavaScript every panel is shown in turn.

### Shell
The "Try the commands" shell is the terminal screen family: screen ground, mono 13px, a dot bar, a prompt, command echoes in white, errors in a soft red, and notes about unbuilt commands in screen-warn amber. Suggestion chips type their command a key at a time (28ms per key; instantly with reduced motion).

### Status Mark (signature)
A kitchen-printer modifier: Departure Mono 12px uppercase, wrapped in `** ` and ` **`, with an optional `· note`. Shipped prints in text color, in review and underway in red-on-ground, planned in secondary text. No pill, no fill, no border.

### Copy Command
A paper strip holding a shell command (`$ ` prompt in print grey) and a Copy button separated by a dashed paper-line rule. Copied, the button prints "Copied" in ribbon red for 1.8s; without clipboard access it selects the command and says "Selected".

### Navigation
The top rail: a sticky bevelled steel channel (rail-hi to rail-mid over 7px, rail-lo at the lip) carrying the masthead ticket on the left, a paper tab in Departure Mono 22px that hangs 7px below the rail. Links are Archivo 600 at width 88%, rail-text, with a 2px underline on hover and on the current page. Under 720px only Docs and GitHub remain. Docs sidebar: a 2px left edge per link in steel line, darkening on hover and turning red-on-ground for the current page.

### Code
Blocks sit on the screen color with screen text, 3px corners, 16px/18px padding, system mono at 0.9rem. Inline code gets an 8% text-color wash with 3px corners.

### Tables
Full-width, tabular numerals, 1px steel rules between rows and a 2px heavy rule under uppercase label headers.


### Scroll motion
Scrolling moves things along the world's own lines, never a generic fade on every section. All of it is CSS scroll-driven animation (`animation-timeline`), with nothing to load; browsers without it, and reduced motion, show the finished state.
- **Progress:** a 12px steel bearing rolls along the top rail's lip as the page scrolls, turning as it goes.
- **Pane split** (`PaneSplits.astro`, in "A pane is your terminal"): one window splits into an editor, a server and its tests as it scrolls through the view. The newest pane takes focus the moment it opens, outlined in red, and the status bar follows. Labeled planned, phase 4.
- **Wires** ("How it works"): a packet travels each wire, keys toward the server and screens back.
- **Roadmap:** each phase slides in along the rail; the phase under way prints out in 12 steps.

## Do's and Don'ts

### Do:
- **Do** put every ticket, receipt and printed strip on the Slip or `.paper` primitive so text tokens rebind to ink.
- **Do** print status with the Status Mark (`** IN REVIEW **`), red only while it is happening now.
- **Do** set headings in Archivo with the width axis narrowing as size grows (62% / 66% / 82%), and keep reading text at normal width with a 38rem measure.
- **Do** keep corners at 2–3px; reserve 6px for the terminal screen.
- **Do** draw rules on paper as 1px dashes and rules on steel as 1px solid lines.
- **Do** keep paper bright in the dark scheme; only steel and shadows darken.

### Don't:
- **Don't** use red for anything settled: shipped status, decoration, section accents or a second button.
- **Don't** make the page itself a dark terminal or use neon green text; the screen is one object under the rail.
- **Don't** give slips a border radius or a straight bottom edge; paper tears.
- **Don't** set prose or headings in Departure Mono, or ticket print in Archivo.
- **Don't** cast shadows from steel surfaces; rails show depth with their bevel gradient.
