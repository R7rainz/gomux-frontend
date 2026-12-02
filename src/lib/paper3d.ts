/**
 * The hero's session tickets as real paper: WebGL sheets that bend and flutter
 * when the pointer brushes past. The HTML tickets stay where they are, see-through,
 * so screen readers still read them; each sheet is printed from its ticket and
 * reprinted whenever the ticket changes (the uptime ticks, a session detaches).
 *
 * Loaded only on desktop with motion allowed. Without WebGL it does nothing,
 * and the HTML tickets stay as they are.
 */
import {
  BufferAttribute,
  CanvasTexture,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from "three";
import { Cloth } from "./cloth";

const FOV = 20; // degrees: a long lens, so a flat sheet looks almost flat
const MARGIN = { side: 48, top: 24, bottom: 140 }; // room around the tickets for them to move into
const LIGHT = new Vector3(-0.35, 0.55, 1).normalize(); // from the top left, in front

type Sheet = {
  ticket: HTMLElement;
  slip: HTMLElement;
  cloth: Cloth;
  mesh: Mesh<PlaneGeometry, MeshBasicMaterial>;
  shadow: Mesh<PlaneGeometry, MeshBasicMaterial>;
  face: HTMLCanvasElement;
  texture: CanvasTexture;
  x: number; // the sheet's top-left corner, in canvas pixels
  y: number;
  width: number;
  height: number;
  stale: boolean; // the ticket changed since the face was printed
};

export async function hangTickets(pass: HTMLElement): Promise<void> {
  const list = pass.querySelector<HTMLElement>(".tickets");
  if (!list) return;
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ alpha: true, antialias: true });
  } catch {
    return; // no WebGL: the HTML tickets stay as they are
  }
  await document.fonts.ready;

  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.className = "paper3d";
  canvas.setAttribute("aria-hidden", "true");
  list.before(canvas);
  pass.dataset.paper = "3d";

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 1, 20000);
  let sheets: Sheet[] = [];
  let hung = false; // the sheets have been built once
  let origin = { left: 0, top: 0 }; // the canvas's corner in the viewport

  /** Size the canvas around the tickets and build one sheet per ticket. */
  function build() {
    for (const s of sheets) {
      scene.remove(s.mesh, s.shadow);
      s.mesh.geometry.dispose();
      s.mesh.material.dispose();
      s.texture.dispose();
      s.shadow.geometry.dispose();
    }
    const box = list!.getBoundingClientRect();
    const host = pass.getBoundingClientRect();
    const width = box.width + MARGIN.side * 2;
    const height = box.height + MARGIN.top + MARGIN.bottom;
    Object.assign(canvas.style, {
      left: `${box.left - host.left - MARGIN.side}px`,
      top: `${box.top - host.top - MARGIN.top}px`,
    });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(width, height);
    // A camera far enough back that the plane z = 0 maps 1:1 onto canvas pixels.
    camera.aspect = width / height;
    camera.position.set(width / 2, -height / 2, height / 2 / Math.tan((FOV * Math.PI) / 360));
    camera.lookAt(width / 2, -height / 2, 0);
    camera.updateProjectionMatrix();
    origin = { left: box.left - MARGIN.side, top: box.top - MARGIN.top };

    sheets = [...list!.querySelectorAll<HTMLElement>(":scope > .ticket")].map((ticket) => {
      const slip = ticket.querySelector<HTMLElement>(".slip")!;
      const r = slip.getBoundingClientRect();
      const cloth = new Cloth(r.width, r.height);
      const face = document.createElement("canvas");
      const texture = new CanvasTexture(face);
      texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
      const geometry = new PlaneGeometry(r.width, r.height, cloth.cols - 1, cloth.rows - 1);
      geometry.setAttribute("color", new BufferAttribute(new Float32Array(cloth.cols * cloth.rows * 3).fill(1), 3));
      const mesh = new Mesh(
        geometry,
        new MeshBasicMaterial({ map: texture, vertexColors: true, side: DoubleSide, alphaTest: 0.5, alphaToCoverage: true }),
      );
      const shadow = new Mesh(
        new PlaneGeometry(r.width + 48, r.height + 48),
        new MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false }),
      );
      scene.add(shadow, mesh);
      return {
        ticket,
        slip,
        cloth,
        mesh,
        shadow,
        face,
        texture,
        x: r.left - origin.left,
        y: r.top - origin.top,
        width: r.width,
        height: r.height,
        stale: true,
      };
    });
    // The first time, hang them with a little sway, as if just slid onto the rail.
    if (!hung) sheets.forEach((s, i) => s.cloth.push(s.width / 2, s.height, s.height, 4 - i * 3, 0, -10));
    hung = true;
    wake(true);
  }

  /** Print a ticket onto its sheet: the paper, its rules and every character, where the page lays them out. */
  function print(s: Sheet) {
    const scale = 2;
    const r = s.slip.getBoundingClientRect();
    s.face.width = Math.round(r.width * scale);
    s.face.height = Math.round(r.height * scale);
    const ctx = s.face.getContext("2d")!;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const style = getComputedStyle(s.slip);

    // The paper, with its serrated tear-off edge.
    const tooth = parseFloat(style.getPropertyValue("--tooth")) || 7;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(r.width, 0);
    ctx.lineTo(r.width, r.height - tooth);
    for (let x = r.width; x > 0; x -= tooth * 2) {
      ctx.lineTo(x - tooth, r.height);
      ctx.lineTo(x - tooth * 2, r.height - tooth);
    }
    ctx.closePath();
    ctx.fillStyle = style.backgroundColor;
    ctx.fill();
    ctx.save();
    ctx.clip();
    const railShadow = ctx.createLinearGradient(0, 0, 0, 12);
    railShadow.addColorStop(0, "rgba(20, 24, 28, 0.16)");
    railShadow.addColorStop(1, "rgba(20, 24, 28, 0)");
    ctx.fillStyle = railShadow;
    ctx.fillRect(0, 0, r.width, 12);

    // Dashed rules.
    ctx.setLineDash([3, 3]);
    for (const hr of s.slip.querySelectorAll("hr")) {
      const h = hr.getBoundingClientRect();
      ctx.strokeStyle = getComputedStyle(hr).borderTopColor;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.moveTo(h.left - r.left, h.top - r.top + 0.5);
      ctx.lineTo(h.right - r.left, h.top - r.top + 0.5);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Every character, at the spot the browser put it.
    ctx.textBaseline = "middle";
    const range = document.createRange();
    const walker = document.createTreeWalker(s.slip, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
      const text = node.data;
      if (!text.trim()) continue;
      const css = getComputedStyle(node.parentElement!);
      ctx.font = `${css.fontStyle} ${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
      ctx.fillStyle = css.color;
      for (let i = 0; i < text.length; i++) {
        if (!text[i]!.trim()) continue;
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const c = range.getBoundingClientRect();
        if (!c.width) continue;
        ctx.fillText(text[i]!, c.left - r.left, c.top - r.top + c.height / 2);
      }
    }
    ctx.restore();
    s.texture.needsUpdate = true;
    s.stale = false;
  }

  /** Move each sheet's mesh to its cloth, and shade the faces turned away from the light. */
  function pose(s: Sheet) {
    const positions = s.mesh.geometry.attributes.position as BufferAttribute;
    const p = s.cloth.pos;
    for (let i = 0; i < positions.count; i++) {
      positions.setXYZ(i, s.x + p[i * 3]!, -(s.y + p[i * 3 + 1]!), p[i * 3 + 2]!);
    }
    positions.needsUpdate = true;
    s.mesh.geometry.computeVertexNormals();
    const normals = s.mesh.geometry.attributes.normal as BufferAttribute;
    const colors = s.mesh.geometry.attributes.color as BufferAttribute;
    const n = new Vector3();
    for (let i = 0; i < normals.count; i++) {
      n.fromBufferAttribute(normals, i);
      const light = Math.min(1.04, 1 - 0.6 * (LIGHT.z - n.dot(LIGHT)));
      colors.setXYZ(i, light, light, light);
    }
    colors.needsUpdate = true;
    // The shadow follows the bottom of the sheet, and spreads as the paper lifts off the steel.
    const bottom = ((s.cloth.rows - 1) * s.cloth.cols + (s.cloth.cols >> 1)) * 3;
    const lift = Math.max(0, p[bottom + 2]!);
    s.shadow.position.set(s.x + s.width / 2 + (p[bottom]! - s.width / 2) * 0.5, -(s.y + s.height / 2 + 10), -6);
    s.shadow.scale.setScalar(1 + lift / 400);
    s.shadow.material.opacity = Math.max(0.35, 1 - lift / 120);
  }

  // Render only while something moves or changes; an idle hero costs nothing.
  let running = false;
  let visible = true;
  let last = 0;
  let still = 0;
  function frame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    let fastest = 0;
    for (const s of sheets) {
      for (let t = 0; t < dt; t += 1 / 120) fastest = Math.max(fastest, s.cloth.step(1 / 120));
      if (s.stale) print(s);
      pose(s);
    }
    renderer.render(scene, camera);
    still = fastest < 0.01 ? still + 1 : 0;
    if (still > 20 || !visible) {
      running = false;
      return;
    }
    requestAnimationFrame(frame);
  }
  /** Render again. `moved` means the paper was pushed: keep going until it settles. A reprint alone draws one frame. */
  function wake(moved = false) {
    if (moved) still = 0;
    if (running || !visible) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }

  // The pointer brushing past: push the paper near it the way it's moving.
  let px = 0;
  let py = 0;
  let pt = 0;
  pass.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const x = e.clientX - origin.left;
    const y = e.clientY - origin.top;
    const dt = Math.max(0.008, (e.timeStamp - pt) / 1000);
    if (pt && dt < 0.1) {
      const vx = (x - px) / dt; // px per second
      const vy = (y - py) / dt;
      for (const s of sheets) {
        if (x < s.x - 20 || x > s.x + s.width + 20 || y < s.y || y > s.y + s.height + 20) continue;
        const speed = Math.min(1600, Math.hypot(vx, vy));
        s.cloth.push(x - s.x, y - s.y, 110, vx / 900, vy / 1800, -speed / 700);
        wake(true);
      }
    }
    px = x;
    py = y;
    pt = e.timeStamp;
  });
  pass.addEventListener("pointerleave", () => (pt = 0));

  // Reprint a sheet when its ticket changes, and rebuild when the layout does.
  const changes = new MutationObserver((records) => {
    for (const s of sheets) if (records.some((r) => s.ticket.contains(r.target))) s.stale = true;
    wake();
  });
  changes.observe(list, { subtree: true, childList: true, characterData: true, attributes: true });
  new ResizeObserver(() => build()).observe(list);
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    for (const s of sheets) s.stale = true;
    wake();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting;
    if (visible) {
      origin = { left: canvas.getBoundingClientRect().left, top: canvas.getBoundingClientRect().top };
      wake();
    }
  }).observe(canvas);
  // The canvas scrolls with the page; keep the pointer mapping right.
  addEventListener("scroll", () => {
    const c = canvas.getBoundingClientRect();
    origin = { left: c.left, top: c.top };
  }, { passive: true });

  // The ResizeObserver's first call builds the sheets.
}

/** A soft dark blur, drawn once and laid under every sheet. */
const shadowTexture = (() => {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.shadowColor = "rgba(10, 12, 14, 0.45)";
  ctx.shadowBlur = 28;
  ctx.shadowOffsetX = 1000; // draw the shape off-canvas and keep only its shadow
  ctx.fillRect(48 - 1000, 40, 160, 176);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
})();
