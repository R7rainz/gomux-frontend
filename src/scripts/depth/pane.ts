/**
 * The 3D layer's one material: a terminal pane as a solid thing. A thin dark
 * slab with a glass screen on its front, lit only by the scene's soft room
 * light, so its edges catch a little light as the camera moves, and a hairline
 * round it like every panel on the page. Its screens are painted here too.
 */
import {
  BoxGeometry,
  Color,
  EdgesGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshStandardMaterial,
  type Texture,
} from "three";
import { paint, print } from "./paint";
import type { Kit } from "./view";

// One unit cube, scaled to each pane: the slab and its hairline share it.
const cube = new BoxGeometry(1, 1, 1);
const outline = new EdgesGeometry(cube);
const RIM = 0.45; // the hairline's strength

export type Pane = {
  object: Group;
  /** Fades the whole pane: 1 is solid, 0 hides it. */
  fade(opacity: number): void;
};

/** A pane `w` by `h` and `d` deep, its front showing `screen`; `glow` is how bright the screen shines. */
export function pane(kit: Kit, screen: Texture, w: number, h: number, d = 0.08, glow = 0.24): Pane {
  const { t } = kit;
  // Each material gets envMap itself: three.js applies envMapIntensity only to a material's own map, not scene.environment.
  const body = new MeshStandardMaterial({
    color: new Color(t.panel),
    metalness: 0.5,
    roughness: 0.5,
    envMap: kit.env,
    envMapIntensity: 0.12,
  });
  const glass = new MeshStandardMaterial({
    color: 0x000000,
    emissive: 0xffffff,
    emissiveMap: screen,
    emissiveIntensity: glow,
    roughness: 0.3,
    envMap: kit.env,
    envMapIntensity: 0.05,
  });
  // A box's faces in order: right, left, top, bottom, front, back.
  const slab = new Mesh(cube, [body, body, body, body, glass, body]);
  const rim = new LineSegments(
    outline,
    new LineBasicMaterial({
      color: new Color(t.text3),
      transparent: true,
      opacity: RIM,
    }),
  );
  slab.scale.set(w, h, d);
  rim.scale.set(w, h, d);
  const object = new Group();
  object.add(slab, rim);
  return {
    object,
    fade(opacity) {
      object.visible = opacity > 0.001;
      for (const m of [body, glass]) {
        m.transparent = opacity < 1;
        m.opacity = opacity;
      }
      rim.material.opacity = RIM * opacity;
    },
  };
}

/** One pane's output: lines repeat to fill it, unless `once`. */
export type Output = { lines: string[]; once?: boolean };

/**
 * A gomux window as its screen shows it: its panes, split by hairlines, over
 * the status bar, drawn as on the page's split panes: the session in green, then its
 * windows, the current one brighter.
 * `layout` places the panes: side by side, one over the other, or a tall one beside two.
 */
export type Win = {
  session: string;
  tabs: string[];
  layout: "one" | "two" | "stacked" | "three";
  panes: Output[];
};

/** Texture rows in a window's height; the status bar takes one and a half. */
const ROWS = 22;

export function windowScreen(kit: Kit, win: Win, w: number, h: number, px = 200) {
  const { t } = kit;
  return paint(kit, w, h, px, (g, width, height) => {
    g.fillStyle = t.paper;
    g.fillRect(0, 0, width, height);
    const lead = height / ROWS;
    const bar = lead * 1.5;
    const body = height - bar;
    const half = width / 2;
    const rects = (
      {
        one: [[0, 0, width, body]],
        two: [
          [0, 0, half, body],
          [half, 0, width - half, body],
        ],
        stacked: [
          [0, 0, width, body / 2],
          [0, body / 2, width, body / 2],
        ],
        three: [
          [0, 0, half, body],
          [half, 0, width - half, body / 2],
          [half, body / 2, width - half, body / 2],
        ],
      } satisfies Record<Win["layout"], [number, number, number, number][]>
    )[win.layout];
    const line = Math.max(1, lead * 0.07);
    g.font = `${lead * 0.6}px ${t.mono}`;
    rects.forEach(([x, y, rw, rh], i) => {
      g.save();
      g.beginPath();
      g.rect(x, y, rw, rh);
      g.clip();
      const out = win.panes[i];
      print(g, t, out.lines, x + lead * 0.7, y + lead * 0.35, lead, y + rh - lead * 0.2, out.once);
      g.restore();
      // The border to its left and above, where it meets another pane.
      g.fillStyle = t.text3;
      g.globalAlpha = 0.55;
      if (x > 0) g.fillRect(x - line / 2, y, line, rh);
      if (y > 0) g.fillRect(x, y - line / 2, rw, line);
      g.globalAlpha = 1;
    });
    // The status bar.
    g.fillStyle = t.bg;
    g.fillRect(0, body, width, bar);
    const mid = body + bar / 2;
    g.font = `${lead * 0.62}px ${t.mono}`;
    let x = lead * 0.7;
    [`[${win.session}]`, ...win.tabs].forEach((label, i) => {
      g.fillStyle = i === 0 ? t.green : i === 1 ? t.fg : t.dim;
      g.fillText(label, x, mid);
      x += g.measureText(label).width + lead * 0.9;
    });
  });
}

/** A single pane's screen, `w` by `h`, with lines `lead` apart (all in world units). */
export function screen(kit: Kit, out: Output, w: number, h: number, lead: number, px = 140) {
  const { t } = kit;
  return paint(kit, w, h, px, (g, width, height) => {
    g.fillStyle = t.paper;
    g.fillRect(0, 0, width, height);
    g.font = `${lead * px * 0.58}px ${t.mono}`;
    print(g, t, out.lines, lead * px * 1.3, lead * px * 1.1, lead * px, height - lead * px * 0.6, out.once);
  });
}
