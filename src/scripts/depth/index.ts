/**
 * The 3D layer behind the landing page (Depth.astro): one WebGL canvas fixed
 * behind the content, and a scene for each chapter, placed against the page's
 * own layout. It draws only when something changes (a scroll, a resize, a
 * scene easing into place), so nothing runs while the page sits still.
 */
import { Color, Fog, PerspectiveCamera, Scene, WebGLRenderer } from "three";
import { tokens } from "./paint";
import { FOV, SPAN, type Kit, type View } from "./view";
import { hero } from "./hero";
import { sessions } from "./sessions";
import { cells } from "./cells";
import { stack } from "./stack";
import { road } from "./road";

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

  const kit: Kit = { t, anisotropy: renderer.capabilities.getMaxAnisotropy() };
  const scene = new Scene();
  const fog = new Fog(new Color(t.bg), 1, 2);
  scene.fog = fog;
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 200);
  const parts = [hero, sessions, cells, stack, road].map((make) => make(kit)).filter((p) => p !== null);
  for (const part of parts) scene.add(part.object);

  const view: View = { now: 0, vw: 1, vh: 1, ppu: 1, scrollY: 0 };
  const size = () => {
    view.vw = host.clientWidth;
    view.vh = host.clientHeight;
    view.ppu = view.vw / SPAN;
    renderer.setSize(view.vw, view.vh, false);
    camera.aspect = view.vw / view.vh;
    const distance = SPAN / (2 * Math.tan((FOV * Math.PI) / 360) * camera.aspect);
    camera.position.set(0, 0, distance);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    fog.near = distance - 2;
    fog.far = distance + 18;
  };

  let queued = false;
  const frame = (now: number) => {
    queued = false;
    view.now = now;
    view.scrollY = scrollY;
    // Every scene reads the page first; the writes below come after all the reads.
    const poses = parts.map((part) => part.pose(view));
    const shown = parts.some((part) => part.object.visible);
    host.style.setProperty("--hole", (poses.find((p) => p.hole !== undefined)?.hole ?? 0).toFixed(3));
    host.style.visibility = shown ? "" : "hidden";
    if (shown) renderer.render(scene, camera);
    if (poses.some((p) => p.busy)) request();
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
