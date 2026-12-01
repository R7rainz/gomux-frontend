/**
 * Every fact about gomux's status lives here, so the landing page and the docs
 * can never disagree. When a work item merges, update this file.
 *
 * Source of truth: CLAUDE.md in the gomux repo (R7rainz/gomux), and the briefs
 * in its docs/briefs/.
 */

/** gomux itself. */
export const repo = "https://github.com/R7rainz/gomux";
/** This website. */
export const siteRepo = "https://github.com/R7rainz/gomux-frontend";
export const blob = `${repo}/blob/main`;
export const asOf = "1 December 2026";
export const goVersion = "1.27.3";

/**
 * Each status means exactly one thing, everywhere on the site.
 * - shipped:  merged on main
 * - review:   built on a branch, waiting to merge
 * - underway: a phase with some items shipped and some not
 * - planned:  not started
 */
export type Status = "shipped" | "review" | "underway" | "planned";

export const statusLabel: Record<Status, string> = {
  shipped: "Shipped",
  review: "In review",
  underway: "Under way",
  planned: "Planned",
};

/** What gomux is for: the five promises from CLAUDE.md §1. */
export const promises: {
  id: string;
  title: string;
  body: string;
  status: Status;
  note: string;
}[] = [
  {
    id: "sessions",
    title: "Sessions that outlive the terminal",
    body: "A server owns your shells. Close the window and they keep running, and `gomux ls` still lists them. Getting back in with `gomux attach` comes with the sessions item.",
    status: "review",
    note: "gomux new, item 012",
  },
  {
    id: "projects",
    title: "Projects, not just sessions",
    body: "`gomux open .` reads the project's checked-in `.gomux.toml`, brings up its panes and commands, and reattaches if it's already running.",
    status: "planned",
    note: "phase 6",
  },
  {
    id: "zero-config",
    title: "Good with zero config",
    body: "Mouse, truecolor, clipboard, a short Escape delay and visible keybinding hints, out of the box.",
    status: "planned",
    note: "v0.1",
  },
  {
    id: "palette",
    title: "One command palette",
    body: "Every action, including plugin actions, searchable in one place: “Switch session”, “Open recent project”.",
    status: "planned",
    note: "phase 7",
  },
  {
    id: "plugins",
    title: "Small, optional plugins",
    body: "git, system monitor, docker and project tasks in the status bar. The core works with none of them, and a plugin can never block or slow it.",
    status: "planned",
    note: "phase 7",
  },
];

/** Where a pane still differs from your bare terminal (CLAUDE.md §1). */
export const gaps: { gap: string; notice: string; closedBy: string }[] = [
  {
    gap: "Terminal identity",
    notice: "Panes see `TERM=xterm-256color`, not your terminal's own, because the emulator implements xterm's features.",
    closedBy: "By design, for now",
  },
  {
    gap: "Default colors",
    notice: "Apps that ask are told white on black, so they pick dark-background colors even in a light terminal.",
    closedBy: "The terminal-colors item",
  },
  {
    gap: "Keys",
    notice: "Legacy key encoding only, with no kitty keyboard protocol.",
    closedBy: "Upstream in x/vt, later",
  },
  {
    gap: "Scrollback and search",
    notice: "None yet. gomux will have its own.",
    closedBy: "Phase 5",
  },
  {
    gap: "Mouse",
    notice: "Not captured yet, so your terminal's own text selection keeps working.",
    closedBy: "Phase 4",
  },
  {
    gap: "Images",
    notice: "Sixel and kitty graphics don't pass through.",
    closedBy: "A non-goal",
  },
];

/** Numbers measured in the briefs. */
export const measurements: { what: string; value: string; detail: string; source?: { label: string; path: string } }[] = [
  {
    what: "100 MB of scrolling output through a pane",
    value: "3.5 s",
    detail: "was 15.2 s",
    source: { label: "item 011", path: "docs/briefs/011-vt-upgrade.md" },
  },
  {
    what: "Snapshot of a busy 200×50 screen",
    value: "0.21 ms",
    detail: "was 1.7 ms, about 8× cheaper",
    source: { label: "item 010", path: "docs/briefs/010-pane-cost.md" },
  },
  {
    what: "That screen, encoded for the client",
    value: "156 KB",
    detail: "a truecolor change every 4 cells",
    source: { label: "item 009", path: "docs/briefs/009-server-sessions.md" },
  },
  {
    what: "Screens a pane may send, at most",
    value: "60 / s",
    detail: "changes in between collapse into one",
  },
  {
    what: "Shells run as login shells in CI",
    value: "6",
    detail: "sh, dash, bash, zsh, fish, nushell",
    source: { label: "item 008", path: "docs/briefs/008-screen-state.md" },
  },
];

export type Phase = {
  n: string;
  title: string;
  summary: string;
  status: Status;
  release?: string;
  items?: { id: string; title: string; status: Status }[];
};

/** The roadmap, CLAUDE.md §9. */
export const phases: Phase[] = [
  { n: "0", title: "Repo hygiene", summary: "License, CI on Linux and macOS, packaging dry runs.", status: "shipped" },
  {
    n: "—",
    title: "Prototype spike",
    summary: "Chose the emulator, the UI library and event-based input. The code was thrown away.",
    status: "shipped",
  },
  {
    n: "1",
    title: "Foundation",
    summary: "The wire protocol, the server on a private socket, `ls` and `kill-server`.",
    status: "shipped",
  },
  {
    n: "2",
    title: "Terminal engine",
    summary: "PTYs, server-side screens, sessions, and the first client that draws a pane.",
    status: "underway",
    items: [
      { id: "006", title: "PTY and process lifecycle", status: "shipped" },
      { id: "008", title: "Screen state on the server, shell matrix", status: "shipped" },
      { id: "009", title: "Sessions in the server", status: "shipped" },
      { id: "010", title: "Snapshots 8× cheaper", status: "shipped" },
      { id: "011", title: "x/vt v0.1.1, 4× faster output", status: "shipped" },
      { id: "012", title: "gomux new, autostart, the client", status: "review" },
    ],
  },
  {
    n: "3",
    title: "Sessions",
    summary: "`attach`, `detach`, `kill`, `rename`, and plain `gomux`.",
    status: "planned",
  },
  {
    n: "4",
    title: "Windows and panes",
    summary: "Splits, zoom, resize, navigation, the status bar, mouse focus and scroll.",
    status: "planned",
    release: "v0.1.0",
  },
  {
    n: "5",
    title: "Terminal reliability",
    summary: "Scrollback, copy mode with OSC 52, several clients on one session.",
    status: "planned",
  },
  {
    n: "6",
    title: "Config and workspaces",
    summary: "TOML config, reload, themes, `.gomux.toml` and `gomux open`.",
    status: "planned",
  },
  { n: "7", title: "Built-in plugins", summary: "The command palette, then git, sysmon, docker and tasks.", status: "planned" },
  {
    n: "8–9",
    title: "External plugins, polish",
    summary: "WASM plugins only if needed; hints, indicators, a man page.",
    status: "planned",
  },
];

/** The CLI surface, CLAUDE.md §5. */
export const commands: { usage: string; does: string; status: Status; since?: string }[] = [
  { usage: "gomux", does: "Attach to the default session, creating it if missing.", status: "planned", since: "sessions item" },
  { usage: "gomux new [name] [-c dir] [--force]", does: "Create a session running your login shell and attach to it. Starts the server if none is running.", status: "review", since: "012" },
  { usage: "gomux ls", does: "List sessions: name, creation time, and whether a client shows it.", status: "shipped", since: "004, 009" },
  { usage: "gomux attach <name>", does: "Show a running session in this terminal.", status: "planned", since: "sessions item" },
  { usage: "gomux detach", does: "Inside a pane: detach the clients of that pane's session. Prefix then d is the usual way.", status: "planned", since: "sessions item" },
  { usage: "gomux kill <name>", does: "End a session and every program in it.", status: "planned", since: "sessions item" },
  { usage: "gomux rename <old> <new>", does: "Rename a session.", status: "planned", since: "sessions item" },
  { usage: "gomux open [dir]", does: "Create or attach the project session for a directory, from its .gomux.toml.", status: "planned", since: "phase 6" },
  { usage: "gomux reload", does: "Reload the config.", status: "planned", since: "phase 6" },
  { usage: "gomux config check", does: "Validate the config without starting anything.", status: "planned", since: "phase 6" },
  { usage: "gomux config default", does: "Print the default config.", status: "planned", since: "phase 6" },
  { usage: "gomux kill-server", does: "Stop the server and every session. Returns once every pane's processes are gone.", status: "shipped", since: "004" },
  { usage: "gomux server", does: "Hidden: run the server. You won't need it once autostart lands.", status: "shipped", since: "004" },
  { usage: "gomux --version", does: "Print the binary and protocol versions.", status: "shipped", since: "004" },
];

/** The facts plate under the hero. */
export const facts: { label: string; value: string }[] = [
  { label: "Written in", value: "Go, with no cgo" },
  { label: "Runs on", value: "macOS and Linux, amd64 and arm64" },
  { label: "Builds to", value: "one static binary" },
  { label: "License", value: "MIT" },
  { label: "Telemetry", value: "none" },
  { label: "Status", value: "pre-alpha, no release yet" },
];

/** Who gomux is for, and who should pick something else. */
export const audience = {
  for: [
    "You work on your own Mac or Linux machine, on several projects at once.",
    "Each project has things that should keep running: a dev server, a test watcher, logs, an editor.",
    "You've lost a shell by closing the wrong window, or meant to learn tmux and never got its config right.",
    "You'd like a project's panes and commands checked into its repo, next to the code.",
    "You want it to work well before you've written a line of config.",
  ],
  elsewhere: [
    "You need it today. gomux is pre-alpha; tmux and zellij are ready now.",
    "Your work lives on remote servers over SSH, where tmux is already installed.",
    "You rely on a tmux config, its keybindings, or iTerm2's tmux integration.",
    "You're on native Windows. WSL counts as Linux and is fine.",
    "You want images in panes, such as sixel or kitty graphics.",
  ],
};

export type Alternative = {
  id: string;
  name: string;
  what: string;
  pickIt: string[];
  gomux: string[];
};

/**
 * Honest comparisons. Only claims we can stand behind: herdr's details come
 * from brief 012, which read its source (e8d7d97).
 */
export const alternatives: Alternative[] = [
  {
    id: "tmux",
    name: "tmux",
    what: "The standard terminal multiplexer, written in C. It's on nearly every server, and it's how most people keep work alive over SSH.",
    pickIt: [
      "You work on remote machines, where it's already installed.",
      "You have a config and muscle memory you're happy with.",
      "You need something mature and proven today.",
    ],
    gomux: [
      "Built for your own machine, around projects: a checked-in `.gomux.toml` and `gomux open .` bring up a project's panes.",
      "Comfortable with no config: mouse, clipboard and visible keybinding hints from the first run.",
      "One searchable command palette for every action.",
      "A different split of work: tmux's server draws straight to your terminal, while gomux's server sends screens and a thin client draws them.",
      "No tmux config or keybinding compatibility, on purpose.",
    ],
  },
  {
    id: "zellij",
    name: "zellij",
    what: "A modern terminal workspace written in Rust, with layouts, WebAssembly plugins, floating panes and on-screen keybinding hints.",
    pickIt: [
      "You want a feature-rich multiplexer you can use today.",
      "You want to write plugins in any language that compiles to WebAssembly.",
      "You like floating panes and a discoverable interface.",
    ],
    gomux: [
      "Smaller on purpose: a few built-in plugins that call the tools you already have, like `git` and `docker`, rather than a plugin platform.",
      "A project's file asks before it runs anything: a cloned repo's commands need your approval first, and again whenever they change.",
      "A pane aims to be indistinguishable from your bare terminal, and every known difference is listed as a bug.",
    ],
  },
  {
    id: "herdr",
    name: "herdr",
    what: "A Rust multiplexer built around AI coding agents: its panes track whether an agent is working, blocked or done.",
    pickIt: [
      "You run several coding agents and want to see at a glance which one needs you.",
      "You want agents to drive panes themselves through its API.",
    ],
    gomux: [
      "General purpose: built around projects and their commands, not agents.",
      "Close in design: both have a thin client that draws, and send your keys to the server as events. gomux borrowed details from it, such as which outer-terminal variables to remove from panes.",
      "Pure Go with no cgo, where herdr embeds Ghostty's terminal emulator, written in Zig.",
    ],
  },
  {
    id: "splits",
    name: "Your terminal's splits",
    what: "Ghostty, kitty, WezTerm and iTerm2 all split windows and open tabs on their own.",
    pickIt: [
      "You only need splits, and it's fine if closing the app ends the shells.",
      "You'd rather have no layer between you and your terminal.",
      "Your terminal has its own multiplexing server, as WezTerm does, and it covers what you need.",
    ],
    gomux: [
      "Work outlives the window: a server keeps every shell running after the app closes.",
      "The same sessions from whichever terminal app you open next.",
      "Projects bring their own layout and commands.",
    ],
  },
];
