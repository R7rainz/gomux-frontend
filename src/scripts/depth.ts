/**
 * The 3D layer behind the landing page (Depth.astro): one WebGL canvas, fixed
 * behind the content. It draws only when something changes (the opening
 * settle, a scroll, a resize), so nothing runs while the page sits still.
 *
 * Behind the hero: a window of five panes holding the same made-up output as
 * the flat backdrop, lying back under the headline so its lines stay level and
 * recede into the dark. The panes settle onto it once, on arrival. Scrolling
 * past the hero lifts the panes off it one by one while the window sinks
 * away, and the layer has faded by the time the session demo arrives.
 */
import {
  CanvasTexture,
  Color,
  Fog,
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from "three";
import { backdropPanes } from "../data/backdrop";

// The window in world units: three columns as in the flat backdrop, a status bar under them.
const W = 16;
const H = 10;
const GAP = 0.16;
const BAR = 0.46;
const COLS = [1.25, 1, 1.2];
const PX = 140; // texture pixels per world unit
const FONT = 0.13; // terminal text, in world units
const FOV = 30;
const FAINT = 0.24; // the whole layer's strength: it sits behind the headline
const SETTLE = 1600; // ms, the arrival
const STAGGER = 90; // ms between panes

type Rect = { x: number; y: number; w: number; h: number }; // centre and size
type Tokens = ReturnType<typeof tokens>;

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const easeOut = (x: number) => 1 - (1 - clamp(x)) ** 4;
const smooth = (from: number, to: number, x: number) => {
  const t = clamp((x - from) / (to - from));
  return t * t * (3 - 2 * t);
};

function tokens() {
  const css = getComputedStyle(document.documentElement);
  const get = (name: string) => css.getPropertyValue(name).trim();
  return {
    bg: get("--bg"),
    paper: get("--bg-2"),
    edge: get("--text-3"),
    fg: get("--t-fg"),
    dim: get("--t-dim"),
    green: get("--t-green"),
    accent: get("--accent"),
    mono: get("--term"),
  };
}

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

// A pane's face: its paper, a hairline edge, then whatever `draw` prints.
function face(r: Rect, t: Tokens, draw: (g: CanvasRenderingContext2D, width: number, height: number) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(r.w * PX);
  canvas.height = Math.round(r.h * PX);
  const g = canvas.getContext("2d")!;
  g.fillStyle = t.paper;
  g.fillRect(0, 0, canvas.width, canvas.height);
  g.strokeStyle = t.edge;
  g.lineWidth = 2;
  g.strokeRect(1, 1, canvas.width - 2, canvas.height - 2);
  g.textBaseline = "middle";
  g.font = `${FONT * PX}px ${t.mono}`;
  draw(g, canvas.width, canvas.height);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

// Output, top to bottom, repeated until the pane is full: prompts in green, commands bright, output dim.
const terminal = (lines: string[], t: Tokens) => (g: CanvasRenderingContext2D, _: number, height: number) => {
  const lead = 0.235 * PX;
  const pad = 0.3 * PX;
  for (let i = 0, y = pad + lead / 2; y + lead / 2 <= height - pad / 2; i++, y += lead) {
    const line = lines[i % lines.length];
    if (line.startsWith("$ ")) {
      g.fillStyle = t.green;
      g.fillText("$", pad, y);
      g.fillStyle = t.fg;
      g.fillText(line.slice(1), pad + g.measureText("$").width, y);
    } else {
      g.fillStyle = t.dim;
      g.fillText(line, pad, y);
    }
  }
};

// gomux's status bar: the attached session in green (live), its windows, the time.
const status = (t: Tokens) => (g: CanvasRenderingContext2D, width: number, height: number) => {
  const pad = 0.3 * PX;
  g.fillStyle = t.accent;
  g.fillText("api", pad, height / 2);
  g.fillStyle = t.dim;
  g.fillText("1 code   2 logs", pad + g.measureText("api").width + 0.5 * PX, height / 2);
  g.textAlign = "right";
  g.fillText("09:41", width - pad, height / 2);
};

/** Starts the layer in `host`, choreographed against `hero`. Returns false when WebGL isn't available. */
export async function start(host: HTMLElement, hero: HTMLElement): Promise<boolean> {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    return false;
  }
  const t = tokens();
  await document.fonts.load(`${FONT * PX}px ${t.mono}`);

  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const scene = new Scene();
  const fog = new Fog(new Color(t.bg), 1, 2);
  scene.fog = fog;
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 200);

  const win = new Group();
  scene.add(win);
  const anisotropy = renderer.capabilities.getMaxAnisotropy();
  const plane = (r: Rect, texture: CanvasTexture) => {
    texture.anisotropy = anisotropy;
    const material = new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, opacity: 0 });
    const mesh = new Mesh(new PlaneGeometry(r.w, r.h), material);
    mesh.position.set(r.x, r.y, 0);
    win.add(mesh);
    return { mesh, material };
  };
  const { panes, bar } = layout();
  const paneMeshes = panes.map((r, i) => plane(r, face(r, t, terminal(backdropPanes[i], t))));
  const barMesh = plane(bar, face(bar, t, status(t)));

  let heroHeight = 1;
  const size = () => {
    const width = host.clientWidth;
    const height = host.clientHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Far enough that the window overhangs the screen's sides a little.
    const distance = (W * 0.92) / (2 * Math.tan((FOV * Math.PI) / 360) * camera.aspect);
    camera.position.set(0, 0, distance);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    fog.near = distance - 2;
    fog.far = distance + 18;
    heroHeight = hero.offsetHeight;
  };

  let born = 0;
  // Poses everything for this moment; true while the arrival is still running.
  const pose = (now: number) => {
    const p = scrollY / heroHeight; // 0 at the top, 1 once the hero has scrolled away
    const away = smooth(0, 0.9, p);
    const presence = FAINT * (1 - smooth(0.3, 0.85, p));
    const s = easeOut((now - born) / SETTLE);
    win.rotation.set(-1.05 - 0.15 * away, 0, 0);
    win.position.set(0, -3.2 - 1.5 * away, -1 - 5 * away);
    paneMeshes.forEach(({ mesh, material }, i) => {
      const own = easeOut((now - born - i * STAGGER) / SETTLE);
      mesh.position.z = 1.4 * (1 - own) + away * (0.4 + i * 0.45);
      material.opacity = presence * own;
    });
    barMesh.material.opacity = presence * s;
    host.style.setProperty("--hole", (1 - smooth(0, 0.5, p)).toFixed(3));
    host.style.visibility = presence > 0 ? "" : "hidden";
    return { busy: now - born < SETTLE + STAGGER * panes.length, visible: presence > 0 };
  };

  let queued = false;
  const frame = (now: number) => {
    queued = false;
    if (!born) born = now;
    const { busy, visible } = pose(now);
    if (visible) renderer.render(scene, camera);
    if (busy) request();
  };
  const request = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(frame);
  };

  host.append(renderer.domElement);
  size();
  addEventListener("scroll", request, { passive: true });
  addEventListener("resize", () => {
    size();
    request();
  });
  document.documentElement.dataset.depth = "";
  request();
  return true;
}
