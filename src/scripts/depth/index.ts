/**
 * The 3D layer behind the landing page (Depth.astro): one WebGL canvas fixed
 * behind the content, showing one space (world.ts) that the camera travels
 * through as the page scrolls, and the chapters' own scenes, held to the
 * page's layout. The pointer moves the camera a little, and the headings with
 * it. It draws only when something changes (a scroll, a resize, the pointer,
 * a scene easing into place), so nothing runs while the page sits still.
 */
import { Color, Fog, Group, PerspectiveCamera, PMREMGenerator, Scene, WebGLRenderer } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { tokens } from "./paint";
import { FOV, SPAN, approach, easeOut, type Kit, type View } from "./view";
import { world } from "./world";
import { sessions } from "./sessions";
import { stack } from "./stack";
import { road } from "./road";

const SWAY = 0.7; // how far the pointer moves the camera, in world units
const DEEP = 28; // how far past the page you can see into the space
const ARRIVE = 2200; // ms: on arrival the camera glides in from further back

/** Starts the layer in `host`. Returns false when WebGL isn't available, leaving the page's flat fallbacks. */
export async function start(host: HTMLElement): Promise<boolean> {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    return false;
  }
  const t = tokens();
  await Promise.all([document.fonts.load(`20px ${t.mono}`), document.fonts.load(`20px ${t.sans}`)]);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));

  // Soft light from every side, as in a quiet room: it shows the panes' edges and glass, nothing glows.
  const pmrem = new PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  const kit: Kit = {
    t,
    anisotropy: renderer.capabilities.getMaxAnisotropy(),
    env,
  };
  const scene = new Scene();
  const fog = new Fog(new Color(t.bg), 1, 2);
  scene.fog = fog;
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 200);
  scene.add(camera);
  // The page's own plane rides with the camera, so the chapters' scenes stay on their place in the layout.
  const page = new Group();
  camera.add(page);
  const space = world(kit);
  if (space) scene.add(space.object);
  const parts = [sessions, stack, road].map((make) => make(kit)).filter((p) => p !== null);
  for (const part of parts) page.add(part.object);

  // Headings lean with the pointer too, a little less than the space behind them.
  const leaners = [...document.querySelectorAll<HTMLElement>(".section-head, .hero .intro")];
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, shown: "" };

  const view: View = { now: 0, vw: 1, vh: 1, ppu: 1, scrollY: 0 };
  let distance = 1;
  const size = () => {
    view.vw = host.clientWidth;
    view.vh = host.clientHeight;
    view.ppu = view.vw / SPAN;
    renderer.setSize(view.vw, view.vh, false);
    camera.aspect = view.vw / view.vh;
    distance = SPAN / (2 * Math.tan((FOV * Math.PI) / 360) * camera.aspect);
    camera.far = distance + DEEP + 4;
    camera.updateProjectionMatrix();
    page.position.z = -distance;
    fog.near = distance - 2;
  };

  let queued = false;
  let last = 0;
  let born = 0;
  const frame = (now: number) => {
    queued = false;
    const dt = last ? Math.min(now - last, 100) : 0;
    last = now;
    born ||= now;
    const arrival = easeOut((now - born) / ARRIVE);
    view.now = now;
    view.scrollY = scrollY;
    // Every scene reads the page first; the writes below come after all the reads.
    const travel = space?.pose(view) ?? { busy: false, z: 0, reach: 1 };
    const poses = parts.map((part) => part.pose(view));
    pointer.x = approach(pointer.x, pointer.tx, dt, 700);
    pointer.y = approach(pointer.y, pointer.ty, dt, 700);
    const lean = `${pointer.x.toFixed(3)} ${pointer.y.toFixed(3)}`;
    if (lean !== pointer.shown) {
      pointer.shown = lean;
      for (const el of leaners) {
        el.style.setProperty("--mx", pointer.x.toFixed(3));
        el.style.setProperty("--my", pointer.y.toFixed(3));
      }
    }
    camera.position.set(pointer.x * SWAY, -pointer.y * SWAY * 0.6, travel.z + distance + 9 * (1 - arrival));
    camera.lookAt(0, 0, travel.z);
    fog.far = fog.near + (DEEP + 2) * travel.reach;
    renderer.render(scene, camera);
    const settling = pointer.x !== pointer.tx || pointer.y !== pointer.ty;
    if (arrival < 1 || settling || travel.busy || poses.some((p) => p.busy)) request();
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
  addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse") return;
      pointer.tx = (e.clientX / view.vw) * 2 - 1;
      pointer.ty = (e.clientY / view.vh) * 2 - 1;
      request();
    },
    { passive: true },
  );
  document.documentElement.dataset.depth = "";
  request();
  return true;
}
