# Product

<!-- impeccable:product-schema 1 -->

Inferred from the maintainer's handoff (2026-12-01) and the repo's `CLAUDE.md`, which stays the source of truth. The maintainer delegated every site decision, so no interview took place. Where this file and `CLAUDE.md` disagree, `CLAUDE.md` wins.

## Platform

web

## Stack

Astro with TypeScript and MDX, building to static files. The maintainer asked for a real framework whose code they can read, not plain HTML, CSS and JS; the choice of Astro was delegated. It lives in its own repository, R7rainz/gomux-frontend, apart from the Go code, and GitHub Pages serves it at https://r7rainz.github.io/gomux-frontend/.

## Users

- **Primary:** developers who spend their day in a terminal on their own laptop or workstation (macOS or Linux), running several projects at once: dev servers, test watchers, logs, editors. Many already know tmux, and use it or gave up on it.
- **Secondary:** contributors and early followers checking what works today and what comes next.

## Product Purpose

gomux is a local-first terminal multiplexer and session manager, written in Go. A long-lived server owns sessions, windows and panes; each pane is a PTY running your shell. Thin clients attach and detach over a private Unix socket, so closing the terminal never kills your work.

The site explains why gomux exists, what works today, what is planned, and how it is built, honestly, for a pre-alpha project.

## Positioning

gomux does not try to replace tmux. tmux is on every server and is the right tool over SSH. gomux is for the developer's own machine:

- **Projects, not just sessions:** `gomux open .` brings up a project's panes and commands from a checked-in `.gomux.toml`, and reattaches if it is already running. (planned, Phase 6)
- **Good with zero config:** mouse, truecolor, clipboard, a short Escape delay and visible keybinding hints.
- **One searchable command palette** for every action, including plugin actions. (planned, Phase 7)
- **Small optional plugins:** git, system monitor, docker, project tasks. (planned, Phase 7)

The maintainer's rule: a pane behaves like your bare terminal. It is not a sandbox (your shell, as you, with your environment), and every difference from the bare terminal is a gap to close, not a feature.

## Operating Context

The five workflows the design must serve (CLAUDE.md §1):

1. `cd ~/code/api && gomux open .` creates session `api` from `.gomux.toml`; running it again attaches.
2. Close the terminal; processes keep running. `gomux attach api` brings them back with their screens intact.
3. Move between projects from the palette ("Switch session", "Open recent project").
4. Split, zoom, resize and navigate with the prefix key or the mouse.
5. Glance at the status bar: branch and dirty state, containers, CPU and memory, window activity.

## Capabilities and Constraints

- **Merged on `main` (items 001 to 015, as of 3 December 2026):** the wire protocol, the server on a private socket, `gomux` and `gomux new` with server autostart and the client that draws a pane, `gomux ls`, `attach`, `detach`, `kill`, `rename`, `kill-server`, `help` and `--version`, the backtick prefix (then `d` to detach), PTY lifecycle, server-side screen state with `x/vt`, sessions that outlive the terminal and can be reattached, typed characters of several code points, and a lighter client (item 014). Phase 3 is done; a session holds a single pane.
- **Planned:** windows and splits, scrollback, mouse, config files, workspaces, palette, plugins.
- **Non-goals:** native Windows (WSL counts as Linux), tmux config compatibility, images in panes, networked sessions, keeping processes alive across a server exit.
- **Status:** pre-alpha, no release yet; 9 of 17 features toward v0.1.0. Install channels (Homebrew tap, AUR, `.deb`) are planned for v0.1.0.
- **Facts on the site** come from `src/data/project.ts`, kept in step with the engine repo's README and CLAUDE.md.

## Brand Commitments

- Name: `gomux`, always lowercase.
- Voice: plain, precise, unhyped; says what works and what doesn't. Follows CLAUDE.md's writing style.
- Never claim gomux sandboxes anything. Describe the socket as private to your user (0700 directory, 0600 socket, peer UID checked both ways).
- No AI attribution anywhere.
- **The site's look (maintainer, 2 December 2026, binding):** smooth and elegant, professional, never cartoonish. Typography carries it and must not be plain. Minimal but not empty; subtle throughout. No 3D. The kitchen-pass look (steel, thermal paper, pixel type) and the Night Train (three.js carriage window, illustrated route) were both rejected, and so were themed design worlds in general. The one illustration kept by request is the train crossing the valley at the foot of the landing page.
- **3D behind the landing page (maintainer, 3 December 2026, amends the above):** add 3D components in the background to make the page more immersive, keeping the theme as it is; layout and scrolling effects may change. So the landing page has one quiet 3D layer, drawn in hairlines, the page's greys and the one green, each scene showing something true about gomux. No 3D in the docs, and phones and reduced motion get still fallbacks. Cartoonish, themed worlds stay out.
- **One continuous space (maintainer, 3 December 2026, the same evening):** the first scenes were "not up to the mark", and the text should have depth too. Of three directions, the maintainer chose one continuous space: the page is one 3D world of solid, softly lit panes and sessions around a server, the camera travels through it as you scroll so each chapter arrives at its own place, and headings and ledes sit in the same perspective, coming in from depth, sharpening from a slight blur and leaning a little with the pointer.

## Evidence on Hand

- Repo: `github.com/R7rainz/gomux`, MIT license.
- Measured numbers from the briefs: snapshots about 8× cheaper (item 010); 100 MB of scrolling output through a pane in 3.5 s instead of 15.2 s (item 011); a 200×50 truecolor screen is about 156 KB as JSON (item 009).
- No logo, no users, no testimonials, no stars, no release. Do not invent any of them.

## Product Principles

1. Honest status over ambition: every feature is labeled shipped, in review, or planned.
2. The pane is your terminal; gomux is a layer, never a sandbox.
3. Small, local, zero-config first; plugins never block the core.
4. Decisions are written down with their reasons; the site points to them.

## Accessibility & Inclusion

WCAG 2.1 AA: text contrast, keyboard navigation, visible focus, reduced motion respected. Code samples must be selectable text, never images.
