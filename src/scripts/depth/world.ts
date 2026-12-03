/**
 * The space behind the landing page, which the page travels through as you
 * scroll: each chapter has its place along one long axis, and the camera
 * glides from one to the next as you read on.
 *
 * It opens on a gomux window behind the headline, whose panes part to let you
 * in. Beyond it, sessions keep running in windows on either side, all the way
 * down. At the far end stands the server that holds them.
 */
import { Group } from "three";
import { backdropPanes } from "../../data/backdrop";
import { pane, screen, windowScreen, type Output, type Win } from "./pane";
import { paint, print } from "./paint";
import { clamp, smooth, type Kit, type View } from "./view";

/** World units between two chapters' places. */
export const GAP = 16;

const [tests, api, web, db, worker]: Output[] = backdropPanes.map((lines) => ({
  lines,
}));
const notes: Output = {
  lines: [
    "$ nvim todo.md",
    "# this week",
    "- fix the flaky login test",
    "- update the api docs",
    "- review the cache change",
    "~",
    "~",
    "~",
    "~",
    "~",
  ],
  once: true,
};
const git: Output = {
  lines: [
    "$ git log --oneline -5",
    "3f2c1a9 fix: retry when the db restarts",
    "9b41e07 feat: add the projects page",
    "c07d5e2 test: cover the session expiry",
    "51aa3b0 docs: describe the cache",
    "e8f9c64 chore: bump go to 1.25",
    "$ git push",
  ],
  once: true,
};
const build: Output = {
  lines: [
    "$ npm run build",
    "vite v6.2.0 building for production",
    "✓ 214 modules transformed",
    "dist/index.html   0.46 kB",
    "dist/assets/index.js  141.20 kB",
    "✓ built in 2.41s",
    "$ ",
  ],
  once: true,
};

/** The demo's three sessions, as their windows would look; the Why chapter shows them too (sessions.ts). */
export const API: Win = {
  session: "api",
  tabs: ["0:code", "1:logs"],
  layout: "two",
  panes: [api, db],
};
export const WEB: Win = {
  session: "web",
  tabs: ["0:dev"],
  layout: "one",
  panes: [web],
};
export const NOTES: Win = {
  session: "notes",
  tabs: ["0:notes"],
  layout: "one",
  panes: [notes],
};

/** The windows running in the space, reused in different sizes. */
const WINDOWS: Win[] = [
  API,
  WEB,
  {
    session: "gomux",
    tabs: ["0:code", "1:test"],
    layout: "three",
    panes: [tests, git, build],
  },
  NOTES,
  {
    session: "api",
    tabs: ["0:code", "1:logs"],
    layout: "stacked",
    panes: [worker, db],
  },
  {
    session: "web",
    tabs: ["0:dev", "1:build"],
    layout: "two",
    panes: [web, build],
  },
];
const ASPECT = 1.6; // every running window's width over its height

// The window behind the headline: three columns as in the flat backdrop, a status bar under them.
const W = 16;
const H = 10;
const SPLIT = 0.16;
const BAR = 0.46;
const COLS = [1.25, 1, 1.2];
const ENTRANCE = -12; // where it stands
const CORE = -GAP * 6 - 8; // where the server stands, at the end

/** A tiny seeded random, so the space is laid out the same on every visit. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/** How far down the page's chapters you are, in chapters: 2.5 is halfway from the third chapter's place to the fourth's. */
function rail(chapters: HTMLElement[], view: View) {
  const tops = chapters.map((el) => el.getBoundingClientRect().top + view.scrollY);
  const focus = view.scrollY + view.vh / 2;
  let i = 0;
  while (i < tops.length - 1 && focus >= tops[i + 1]) i++;
  const end = i < tops.length - 1 ? tops[i + 1] : document.documentElement.scrollHeight;
  const t = clamp((focus - tops[i]) / (end - tops[i]));
  // Linger while the chapter is read, then glide to the next place as it ends.
  return i + 0.3 * t + 0.7 * smooth(0.55, 1, t);
}

/** z: where the page's plane is along the axis. reach: how far into the space you can see, 1 at most. */
export type World = {
  object: Group;
  pose(view: View): { busy: boolean; z: number; reach: number };
};

export function world(kit: Kit): World | null {
  const chapters = [...document.querySelectorAll<HTMLElement>("main > section")];
  if (chapters.length < 2) return null;
  const object = new Group();

  // The entrance: the window's panes as separate slabs, so they can part.
  const total = COLS.reduce((a, b) => a + b, 0);
  const widths = COLS.map((c) => ((W - SPLIT * 2) * c) / total);
  const left = [-W / 2, -W / 2 + widths[0] + SPLIT, -W / 2 + widths[0] + widths[1] + SPLIT * 2];
  const rowH = (H - SPLIT) / 2;
  const cell = (col: number, row: number, tall = false) => {
    const h = tall ? H : rowH;
    const top = row === 0 ? H / 2 : H / 2 - rowH - SPLIT;
    return {
      x: left[col] + widths[col] / 2,
      y: top - h / 2,
      w: widths[col],
      h,
    };
  };
  const entrance = new Group();
  entrance.position.set(0, 0.2, ENTRANCE);
  const doors = [cell(0, 0, true), cell(1, 0), cell(2, 0), cell(1, 1), cell(2, 1)].map((r, i) => {
    const p = pane(kit, screen(kit, { lines: backdropPanes[i] }, r.w, r.h, 0.27), r.w, r.h, 0.14, 0.09);
    p.object.position.set(r.x, r.y, 0);
    entrance.add(p.object);
    // Each pane leaves the way it faces from the window's middle.
    const away = Math.hypot(r.x / W, r.y / H) || 1;
    return { p, r, dx: r.x / W / away, dy: r.y / H / away };
  });
  const barMap = paint(kit, W, BAR, 140, (g, width, height) => {
    const { t } = kit;
    g.fillStyle = t.bg;
    g.fillRect(0, 0, width, height);
    g.font = `${height * 0.48}px ${t.mono}`;
    let x = height * 0.6;
    ["[api]", "0:code", "1:logs"].forEach((label, i) => {
      g.fillStyle = i === 0 ? t.green : i === 1 ? t.fg : t.dim;
      g.fillText(label, x, height / 2);
      x += g.measureText(label).width + height * 0.7;
    });
  });
  const bar = pane(kit, barMap, W, BAR, 0.14, 0.2);
  bar.object.position.set(0, -H / 2 - SPLIT - BAR / 2, 0);
  entrance.add(bar.object);
  object.add(entrance);

  // The way down: running windows on either side, turned in towards you.
  const maps = WINDOWS.map((win) => windowScreen(kit, win, 3.2, 3.2 / ASPECT));
  const random = seeded(15);
  let side = 1;
  let n = 0;
  for (let z = ENTRANCE - 9; z > CORE + 14; z -= 3 + random() * 1.6) {
    side = random() < 0.85 ? -side : side;
    const w = 3 + random() * 1.6;
    const p = pane(kit, maps[n++ % maps.length], w, w / ASPECT);
    p.object.position.set(side * (8.4 + random() * 1.4), (random() * 2 - 1) * 2.4, z);
    p.object.rotation.set(0, -side * (0.52 + random() * 0.12), 0);
    object.add(p.object);
  }

  // The end: the server, holding the sessions, which wait round it.
  const core = new Group();
  core.position.set(0, 1.4, CORE);
  const face = paint(kit, 5.2, 2.6, 170, (g, width, height) => {
    const { t } = kit;
    g.fillStyle = t.paper;
    g.fillRect(0, 0, width, height);
    const lead = height / 7;
    g.font = `${lead * 0.58}px ${t.mono}`;
    print(
      g,
      t,
      [
        "$ gomux ls",
        "api      created 09:12",
        "web      created 09:14",
        "notes    created 09:20",
        "gomux    created 10:02",
      ],
      lead,
      lead * 0.6,
      lead,
      height,
      true,
    );
    g.fillStyle = t.text3;
    g.textAlign = "right";
    g.fillText("gomux server", width - lead, height - lead * 0.8);
  });
  const server = pane(kit, face, 5.2, 2.6, 1.6, 0.36);
  core.add(server.object);
  const RING = 6;
  for (let i = 0; i < RING; i++) {
    const a = (i / RING) * Math.PI * 2 + Math.PI / RING;
    const w = 2.6;
    const p = pane(kit, maps[i], w, w / ASPECT);
    p.object.position.set(Math.cos(a) * 6.2, Math.sin(a) * 3.6, -0.6);
    p.object.rotation.set(Math.sin(a) * 0.35, -Math.cos(a) * 0.45, 0);
    core.add(p.object);
  }
  object.add(core);

  return {
    object,
    pose(view) {
      const r = rail(chapters, view);
      // The entrance parts as you come to it, each pane a beat after the one before.
      doors.forEach(({ p, r: home, dx, dy }, i) => {
        const open = smooth(0.06 + i * 0.03, 0.42 + i * 0.03, r);
        p.object.position.set(home.x + dx * open * 16, home.y + dy * open * 14, open * 3);
        p.object.rotation.set(dy * open * 0.5, -dx * open * 0.9, 0);
      });
      const open = smooth(0.06, 0.42, r);
      bar.object.position.y = -H / 2 - SPLIT - BAR / 2 - open * 9;
      bar.object.rotation.x = open * 0.5;
      entrance.visible = r < 1.2;
      // As the page ends, the space falls dark, leaving the valley at its foot on its own.
      const end = document.documentElement.scrollHeight - view.vh;
      const reach = 1 - 0.95 * smooth(end - view.vh * 0.45, end, view.scrollY);
      return { busy: false, z: -r * GAP, reach };
    },
  };
}
