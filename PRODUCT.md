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

- **Merged on `main` (items 001 to 011):** the wire protocol, the server on a private socket, `gomux server`, `gomux ls`, `gomux kill-server`, `gomux --version`, PTY lifecycle, server-side screen state with `x/vt`, sessions in the server, cheaper snapshots, `x/vt` v0.1.1.
- **In review (item 012, branch `feat/012-gomux-new`, not merged):** `gomux new`, server autostart, the Bubble Tea client that draws a pane. Document it as "landing next", never as shipped.
- **Planned:** attach, detach, kill, rename, windows and splits, scrollback, mouse, config files, workspaces, palette, plugins.
- **Non-goals:** native Windows (WSL counts as Linux), tmux config compatibility, images in panes, networked sessions, keeping processes alive across a server exit.
- **Status:** pre-alpha, no release yet. Install channels (Homebrew tap, AUR, `.deb`) are planned for v0.1.0.

## Brand Commitments

- Name: `gomux`, always lowercase.
- Voice: plain, precise, unhyped; says what works and what doesn't. Follows CLAUDE.md's writing style.
- Never claim gomux sandboxes anything. Describe the socket as private to your user (0700 directory, 0600 socket, peer UID checked both ways).
- No AI attribution anywhere.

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
