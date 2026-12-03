/**
 * How it works, pinned: your terminal, the gomux client and the gomux server
 * as three layers (the page draws the wires between them). The stack opens as the chapter
 * arrives and stays beside the three descriptions while they scroll past;
 * the layer being read comes forward and lifts a little.
 */
import { Group, Mesh, MeshBasicMaterial, PlaneGeometry } from "three";
import { pane } from "./pane";
import { paint, sheet, type Tokens } from "./paint";
import { anchor, approach, smooth, through, type Kit, type Part, type View } from "./view";

// In slot heights: the slot is 1 tall.
const LW = 0.6;
const LD = 0.4;
const SW = 0.7; // the server is wider, and has depth
const SD = 0.48;
const SH = 0.04;
const PX = 900;
const PEAK = 1;
const QUIET = 0.38; // a layer nobody is reading

// Each layer's height in the stack, closed and open.
const CLOSED = [0.08, 0.03, -0.04];
const OPEN = [0.36, 0.04, -0.3];

function label(g: CanvasRenderingContext2D, t: Tokens, text: string, height: number) {
  g.font = `${0.036 * PX}px ${t.mono}`;
  g.fillStyle = t.text2;
  g.fillText(text, 0.04 * PX, height - 0.04 * PX);
}

export function stack(kit: Kit): Part | null {
  const slot = document.querySelector<HTMLElement>('[data-scene="stack"]');
  const pin = slot?.closest<HTMLElement>(".pin");
  const stations = [...document.querySelectorAll<HTMLElement>("#how .station")];
  if (!slot || !pin || stations.length !== 3) return null;
  const { t } = kit;

  const tower = new Group();
  const layer = (thing: { object: Group | Mesh; fade(opacity: number): void }, lift = 0) => {
    const group = new Group();
    thing.object.rotation.x = -Math.PI / 2; // lying flat, face up
    thing.object.position.y = lift;
    group.add(thing.object);
    tower.add(group);
    return { group, fade: thing.fade };
  };

  // Your terminal: just its outline. gomux draws into it and leaves nothing behind.
  const outline = new MeshBasicMaterial({
    map: paint(kit, LW, LD, PX, (g, width, height) => {
      g.strokeStyle = t.text2;
      g.lineWidth = 3;
      g.strokeRect(1.5, 1.5, width - 3, height - 3);
      label(g, t, "your terminal", height);
    }),
    transparent: true,
    depthWrite: false,
  });
  const terminal = layer({
    object: new Mesh(new PlaneGeometry(LW, LD), outline),
    fade: (opacity) => (outline.opacity = opacity),
  });
  // The client: a thin sheet.
  const client = layer(
    pane(
      kit,
      paint(kit, LW, LD, PX, (g, width, height) => {
        sheet(g, width, height, t.paper, t.text3, 3);
        label(g, t, "gomux client", height);
      }),
      LW,
      LD,
      0.012,
      0.9,
    ),
  );
  // The server: a slab holding the sessions, each still running.
  const server = layer(
    pane(
      kit,
      paint(kit, SW, SD, PX, (g, width, height) => {
        sheet(g, width, height, t.panel, t.text3, 3);
        const pad = 0.045 * PX;
        const tile = (width - pad * 4) / 3;
        ["api", "web", "notes"].forEach((name, i) => {
          const x = pad + i * (tile + pad);
          g.strokeStyle = t.text3;
          g.lineWidth = 2;
          g.strokeRect(x, pad, tile, height * 0.5);
          g.font = `${0.03 * PX}px ${t.mono}`;
          g.fillStyle = t.text;
          g.fillText(name, x + 0.025 * PX, pad + 0.04 * PX);
          g.fillStyle = t.accent;
          g.fillText("running", x + 0.025 * PX, pad + 0.09 * PX);
        });
        label(g, t, "gomux server", height);
      }),
      SW,
      SD,
      SH,
      0.9,
    ),
    SH / 2,
  );
  const layers = [terminal, client, server];

  const object = new Group();
  object.add(tower);
  const emphasis = [1, QUIET, QUIET];
  let last = 0;

  return {
    object,
    pose(view: View) {
      const box = pin.getBoundingClientRect();
      const progress = through(box, view);
      const presence = PEAK * smooth(0.02, 0.14, progress) * (1 - smooth(0.9, 1, progress));
      const rect = slot.getBoundingClientRect();
      object.visible = presence > 0 && rect.height > 0;
      const dt = last ? view.now - last : 0;
      last = view.now;
      if (!object.visible) return { busy: false };

      // The layer being read: the description nearest the middle of the screen.
      const middle = view.vh / 2;
      const distances = stations.map((s) => {
        const r = s.getBoundingClientRect();
        return Math.abs(r.top + r.height / 2 - middle);
      });
      const reading = distances.indexOf(Math.min(...distances));

      const { x, y, size } = anchor(rect, view);
      object.position.set(x, y, 0);
      object.scale.setScalar(size);
      const open = smooth(0.04, 0.3, progress);
      tower.rotation.set(0.5, -0.7 + 0.4 * progress, 0);

      let busy = false;
      layers.forEach((l, i) => {
        emphasis[i] = approach(emphasis[i], i === reading ? 1 : QUIET, dt);
        busy ||= emphasis[i] !== (i === reading ? 1 : QUIET);
        l.group.position.y = CLOSED[i] + (OPEN[i] - CLOSED[i]) * open + 0.03 * (emphasis[i] - QUIET);
        l.fade(presence * emphasis[i]);
      });
      return { busy };
    },
  };
}
