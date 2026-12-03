/**
 * Behind the hero: a window of five panes holding the same made-up output as
 * the flat backdrop, lying back under the headline so its lines stay level and
 * recede into the dark. The panes settle onto it once, on arrival. Scrolling
 * past the hero lifts the panes off it one by one while the window sinks
 * away, and it has faded by the time the session demo arrives.
 */
import { Group, Mesh, MeshBasicMaterial, PlaneGeometry } from "three";
import { backdropPanes } from "../../data/backdrop";
import { paint, print, sheet } from "./paint";
import { easeOut, smooth, type Kit, type Part, type View } from "./view";

// The window in world units: three columns as in the flat backdrop, a status bar under them.
const W = 16;
const H = 10;
const GAP = 0.16;
const BAR = 0.46;
const COLS = [1.25, 1, 1.2];
const PX = 140; // texture pixels per world unit
const FONT = 0.13; // terminal text, in world units
const FAINT = 0.24; // its strength: it sits behind the headline
const SETTLE = 1600; // ms, the arrival
const STAGGER = 90; // ms between panes

type Rect = { x: number; y: number; w: number; h: number }; // centre and size

function layout(): { panes: Rect[]; bar: Rect } {
  const total = COLS.reduce((a, b) => a + b, 0);
  const widths = COLS.map((c) => ((W - GAP * 2) * c) / total);
  const left = [-W / 2, -W / 2 + widths[0] + GAP, -W / 2 + widths[0] + widths[1] + GAP * 2];
  const rowH = (H - GAP) / 2;
  const cell = (col: number, row: number, tall = false): Rect => {
    const h = tall ? H : rowH;
    const top = row === 0 ? H / 2 : H / 2 - rowH - GAP;
    return { x: left[col] + widths[col] / 2, y: top - h / 2, w: widths[col], h };
  };
  return {
    panes: [cell(0, 0, true), cell(1, 0), cell(2, 0), cell(1, 1), cell(2, 1)],
    bar: { x: 0, y: -H / 2 - GAP - BAR / 2, w: W, h: BAR },
  };
}

export function hero(kit: Kit): Part | null {
  const section = document.querySelector<HTMLElement>(".hero");
  if (!section) return null;
  const { t } = kit;
  const font = `${FONT * PX}px ${t.mono}`;

  const win = new Group();
  const plane = (r: Rect, draw: (g: CanvasRenderingContext2D, width: number, height: number) => void) => {
    const map = paint(kit, r.w, r.h, PX, (g, width, height) => {
      sheet(g, width, height, t.paper, t.text3);
      g.font = font;
      draw(g, width, height);
    });
    const material = new MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity: 0 });
    const mesh = new Mesh(new PlaneGeometry(r.w, r.h), material);
    mesh.position.set(r.x, r.y, 0);
    win.add(mesh);
    return { mesh, material };
  };
  const { panes, bar } = layout();
  const paneMeshes = panes.map((r, i) =>
    plane(r, (g, _, height) => print(g, t, backdropPanes[i], 0.3 * PX, 0.3 * PX, 0.235 * PX, height - 0.15 * PX)),
  );
  // gomux's status bar: the attached session in green (live), its windows, the time.
  const barMesh = plane(bar, (g, width, height) => {
    const pad = 0.3 * PX;
    g.fillStyle = t.accent;
    g.fillText("api", pad, height / 2);
    g.fillStyle = t.dim;
    g.fillText("1 code   2 logs", pad + g.measureText("api").width + 0.5 * PX, height / 2);
    g.textAlign = "right";
    g.fillText("09:41", width - pad, height / 2);
  });

  let born = 0;
  return {
    object: win,
    pose(view: View) {
      if (!born) born = view.now;
      const p = view.scrollY / section.offsetHeight; // 0 at the top, 1 once the hero has scrolled away
      const away = smooth(0, 0.9, p);
      const presence = FAINT * (1 - smooth(0.3, 0.85, p));
      const age = view.now - born;
      win.visible = presence > 0;
      win.rotation.set(-1.05 - 0.15 * away, 0, 0);
      win.position.set(0, -3.2 - 1.5 * away, -1 - 5 * away);
      paneMeshes.forEach(({ mesh, material }, i) => {
        const own = easeOut((age - i * STAGGER) / SETTLE);
        mesh.position.z = 1.4 * (1 - own) + away * (0.4 + i * 0.45);
        material.opacity = presence * own;
      });
      barMesh.material.opacity = presence * easeOut(age / SETTLE);
      return { busy: age < SETTLE + STAGGER * panes.length, hole: 1 - smooth(0, 0.5, p) };
    },
  };
}
