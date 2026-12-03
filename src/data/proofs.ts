/**
 * The terminals in the comparison: one difference per alternative, shown as
 * two short sessions side by side. tmux, gomux and the plain-terminal runs were
 * recorded on a real pty (macOS, a throwaway HOME, tmux on its own socket with
 * no config); the lines are copied from those recordings. zellij and herdr
 * aren't installed here, so their lines come from their docs and source at the
 * version named, and print no output we haven't seen.
 */
import type { Status } from "./project";

export const recordedOn = "3 December 2026";

export type ProofLine =
  /** Typed at the prompt. An empty command is a prompt where typing doesn't show. */
  | { cmd: string }
  /** Printed by a program; a tone marks a failure or a success. */
  | { out: string; tone?: "red" | "green" }
  /** What happens off screen, written as a shell comment. */
  | { note: string };

export type ProofSide = {
  /** The caption under the terminal: what ran and where the lines come from. */
  source: string;
  /** Set when gomux's side isn't built yet. */
  status?: { is: Status; note: string };
  lines: ProofLine[];
};

export type Proof = { title: string; them: ProofSide; gomux: ProofSide };

const gomuxToday = "gomux built from main (5fafa2b), recorded on macOS";

export const proofs: Record<string, Proof> = {
  tmux: {
    title: "When the server crashes",
    them: {
      source: "tmux 3.8 with no config, recorded on macOS",
      lines: [
        { cmd: "tmux new -s api" },
        { note: "# the tmux server crashes" },
        { out: "[server exited unexpectedly]" },
        { note: "# type echo back: it runs, but doesn't show" },
        { cmd: "" },
        { out: "back" },
        { note: "# input stays hidden until you run reset" },
      ],
    },
    gomux: {
      source: gomuxToday,
      lines: [
        { cmd: "gomux new api" },
        { note: "# the gomux server crashes" },
        { out: "[server exited]" },
        { cmd: "echo back" },
        { out: "back" },
        { note: "# your terminal is as you left it" },
      ],
    },
  },
  zellij: {
    title: "A project's layout file",
    them: {
      source: "zellij 0.46.1, from its docs and source",
      lines: [
        { cmd: "cat dev.kdl" },
        { out: "layout {" },
        { out: '    pane command="npm" { args "run" "dev"; }' },
        { out: '    pane command="go" { args "test" "./..."; }' },
        { out: "}" },
        { cmd: "zellij --layout ./dev.kdl" },
        { note: "# both commands start as the session opens" },
      ],
    },
    gomux: {
      source: "gomux's design for project files; the prompt's wording isn't final",
      status: { is: "planned", note: "phase 6" },
      lines: [
        { cmd: "cat .gomux.toml" },
        { out: "[[panes]]" },
        { out: 'command = "npm run dev"' },
        { out: "[[panes]]" },
        { out: 'command = "go test ./..."' },
        { cmd: "gomux open ." },
        { out: ".gomux.toml will run:" },
        { out: "  npm run dev" },
        { out: "  go test ./..." },
        { out: "Run these? [y/N]" },
        { note: "# and asks again whenever the file changes" },
      ],
    },
  },
  herdr: {
    title: "Where a workspace lives",
    them: {
      source: "herdr 0.9.5, from its docs",
      lines: [
        { cmd: "herdr" },
        { note: "# starts or attaches to the default session" },
        { cmd: "herdr workspace create --cwd ~/code/api --label api" },
        { note: "# made at runtime, kept in herdr's own state" },
      ],
    },
    gomux: {
      source: "gomux's design for project files",
      status: { is: "planned", note: "phase 6" },
      lines: [
        { cmd: "cat .gomux.toml" },
        { out: 'name = "api"' },
        { out: "[[panes]]" },
        { out: 'command = "go run ./cmd/api"' },
        { cmd: "git add .gomux.toml" },
        { cmd: "gomux open ." },
        { note: "# anyone who clones the repo gets the same panes" },
      ],
    },
  },
  splits: {
    title: "When you close the window",
    them: {
      source: "A plain terminal split, recorded on macOS as the hangup a closing window sends",
      lines: [
        { cmd: "python3 -m http.server 3000" },
        { out: "Serving HTTP on :: port 3000 (http://[::]:3000/) ..." },
        { note: "# close the window, open a new one" },
        { cmd: "curl -sSI localhost:3000 | head -1" },
        { out: "curl: (7) Failed to connect to localhost port 3000 after 0 ms: Couldn't connect to server", tone: "red" },
      ],
    },
    gomux: {
      source: gomuxToday,
      lines: [
        { cmd: "gomux new api" },
        { cmd: "python3 -m http.server 3000" },
        { out: "Serving HTTP on :: port 3000 (http://[::]:3000/) ..." },
        { note: "# close the window, open a new one" },
        { cmd: "gomux ls" },
        { out: "api   created 2026-12-03 12:00" },
        { cmd: "curl -sSI localhost:3000 | head -1" },
        { out: "HTTP/1.0 200 OK", tone: "green" },
      ],
    },
  },
};
