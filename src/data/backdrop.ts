/**
 * Made-up output for the window of panes behind the hero headline. The flat
 * backdrop (Hero.astro) and the 3D one (scripts/depth.ts) both print these.
 */
export const backdropPanes: string[][] = [
  [
    "$ go test ./...",
    "ok   internal/proto    0.31s",
    "ok   internal/sock     0.12s",
    "ok   internal/server   1.12s",
    "ok   internal/term     2.40s",
    "ok   internal/config   0.08s",
    "PASS",
    "$ go vet ./...",
    "$ git status --short",
    " M internal/server/session.go",
    " M internal/term/pane.go",
    "$ go build -o bin/gomux ./cmd/gomux",
  ],
  [
    "09:41:02 listening on :8080",
    "09:41:07 GET /healthz 200 0.4ms",
    "09:41:11 GET /v1/projects 200 3.1ms",
    "09:41:16 POST /v1/sessions 201 7.8ms",
    "09:41:19 GET /v1/projects/42 200 2.2ms",
    "09:41:23 PATCH /v1/projects/42 204 5.6ms",
    "09:41:28 GET /v1/me 200 1.4ms",
    "09:41:31 GET /healthz 200 0.3ms",
  ],
  [
    "vite v6.2.0  dev server running",
    "  ➜  Local:   http://localhost:5173/",
    "12:04:11 [vite] page reload src/App.tsx",
    "12:04:19 [vite] hmr update /src/Nav.tsx",
    "12:05:02 [vite] hmr update /src/Card.tsx",
    "12:05:40 [vite] page reload src/main.tsx",
  ],
  [
    "$ docker compose up db",
    "db-1  | database system is ready",
    "db-1  | checkpoint starting: time",
    "db-1  | checkpoint complete: wrote 14 buffers",
    "db-1  | connection authorized: user=api",
    "db-1  | checkpoint starting: time",
  ],
  [
    "$ tail -f logs/worker.log",
    "worker: picked job 1832 (email)",
    "worker: job 1832 done in 212ms",
    "worker: picked job 1833 (thumbnail)",
    "worker: job 1833 done in 1.1s",
    "worker: idle",
  ],
];
