/**
 * Hung paper slips as real paper: WebGL sheets that stir in a gentle draft and
 * bend and flutter when the pointer brushes past. The HTML slips stay where they
 * are, see-through, so screen readers and links still work; each sheet is
 * printed from its slip and reprinted whenever the slip changes (the hero's
 * uptime ticks, a session detaches).
 *
 * Loaded only on desktop with motion allowed. Without WebGL it does nothing,
 * and the HTML slips stay as they are.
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
const MARGIN = { side: 48, top: 24, bottom: 140 }; // room around the slips for them to move into
const LIGHT = new Vector3(-0.35, 0.55, 1).normalize(); // from the top left, in front
const BREEZE = 650; // px/s²: the draft through the pass, enough to see the paper breathe
const STEP = 1 / 120; // seconds of simulation per physics step

type Sheet = {
  wrap: HTMLElement; // the .slip-wrap: holds the bearing
  slip: HTMLElement; // the paper itself
  cloth: Cloth;
  mesh: Mesh<PlaneGeometry, MeshBasicMaterial>;
  face: HTMLCanvasElement;
  texture: CanvasTexture;
  x: number; // the sheet's top-left corner, in canvas pixels
  y: number;
  width: number;
  height: number;
  phase: number; // so the sheets don't stir in step with each other
  stale: boolean; // the slip changed since the face was printed
};

/** Hang every `.slip-wrap` directly inside `list` as WebGL paper, drawn on a canvas inside `host`. */
export async function hangPaper(host: HTMLElement, list: HTMLElement): Promise<void> {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ alpha: true, antialias: true });
  } catch {
    return; // no WebGL: the HTML slips stay as they are
  }
  await document.fonts.ready;

  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  // Over the slips, under their bearings, and never in the pointer's way.
  Object.assign(canvas.style, { position: "absolute", zIndex: "2", pointerEvents: "none" });
  if (getComputedStyle(host).position === "static") host.style.position = "relative";
  list.before(canvas);
  host.dataset.paper = "3d"; // Slip.astro's 2D swing stands down here

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 1, 20000);
  const seed = Math.random() * 100;
  let sheets: Sheet[] = [];
  let hung = false; // the sheets have been built once
  let origin = { left: 0, top: 0 }; // the canvas's corner in the viewport

  /** Size the canvas around the slips and build one sheet per slip. */
  function build() {
    for (const s of sheets) {
      scene.remove(s.mesh);
      s.mesh.geometry.dispose();
      s.mesh.material.dispose();
      s.texture.dispose();
    }
    const wraps = [...list.children].filter((el): el is HTMLElement => el.classList.contains("slip-wrap"));
    for (const wrap of wraps) {
      // The canvas draws the paper now; the HTML stays for readers, links and the bearing.
      Object.assign(wrap.style, { animation: "none", filter: "none" });
      wrap.querySelector<HTMLElement>(".slip")!.style.opacity = "0";
    }
    const box = list.getBoundingClientRect();
    const hostBox = host.getBoundingClientRect();
    const width = box.width + MARGIN.side * 2;
    const height = box.height + MARGIN.top + MARGIN.bottom;
    Object.assign(canvas.style, {
      left: `${box.left - hostBox.left - MARGIN.side}px`,
      top: `${box.top - hostBox.top - MARGIN.top}px`,
    });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(width, height);
    // A camera far enough back that the plane z = 0 maps 1:1 onto canvas pixels.
    camera.aspect = width / height;
    camera.position.set(width / 2, -height / 2, height / 2 / Math.tan((FOV * Math.PI) / 360));
    camera.lookAt(width / 2, -height / 2, 0);
    camera.updateProjectionMatrix();
    origin = { left: box.left - MARGIN.side, top: box.top - MARGIN.top };

    sheets = wraps.map((wrap, i) => {
      const slip = wrap.querySelector<HTMLElement>(".slip")!;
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
      scene.add(mesh);
      return {
        wrap,
        slip,
        cloth,
        mesh,
        face,
        texture,
        x: r.left - origin.left,
        y: r.top - origin.top,
        width: r.width,
        height: r.height,
        phase: seed + i * 2.3,
        stale: true,
      };
    });
    // The first time, hang them with a little sway, as if just slid onto the rail.
    if (!hung) sheets.forEach((s, i) => s.cloth.push(s.width / 2, s.height, s.height, 4 - i * 3, 0, -10));
    hung = true;
    wake();
  }

  /** Print a slip onto its sheet: the paper, its rules, backgrounds and every character, where the page lays them out. */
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

    // Tinted backgrounds inside the slip, such as inline code.
    for (const el of s.slip.querySelectorAll<HTMLElement>("*")) {
      const bg = getComputedStyle(el).backgroundColor;
      if (bg === "rgba(0, 0, 0, 0)" || bg === "transparent") continue;
      ctx.fillStyle = bg;
      for (const b of el.getClientRects()) ctx.fillRect(b.left - r.left, b.top - r.top, b.width, b.height);
    }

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
    ctx.setLineDash([]);

    // Every character, at the spot the browser put it.
    ctx.textBaseline = "middle";
    const range = document.createRange();
    const walker = document.createTreeWalker(s.slip, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
      const text = node.data;
      if (!text.trim()) continue;
      const css = getComputedStyle(node.parentElement!);
      ctx.font = `${css.fontStyle} ${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
      ctx.fontStretch = stretchKeyword(css.fontStretch);
      ctx.fillStyle = css.color;
      const condensed = css.fontStretch !== "100%";
      const link = node.parentElement!.closest("a") !== null;
      for (let i = 0; i < text.length; i++) {
        const ch = text[i]!;
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const c = range.getBoundingClientRect();
        if (!c.width) continue;
        const x = c.left - r.left;
        const y = c.top - r.top;
        if (ch.trim()) {
          // Canvas only knows a few widths of a variable font, so fit condensed glyphs to the width the page gave them.
          const fit = condensed ? Math.min(1.4, Math.max(0.6, c.width / (ctx.measureText(ch).width || c.width))) : 1;
          ctx.save();
          ctx.translate(x, y + c.height / 2);
          ctx.scale(fit, 1);
          ctx.fillText(ch, 0, 0);
          ctx.restore();
        }
        if (link) ctx.fillRect(x, y + c.height - 2, c.width, 1);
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
  }

  // The paper always stirs, so it renders every frame, but only while it's on screen.
  let running = false;
  let visible = true;
  let last = 0;
  function frame(now: number) {
    if (!visible) {
      running = false;
      return;
    }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    for (const s of sheets) {
      for (let t = 0; t < dt; t += STEP) {
        s.cloth.breeze(now / 1000 + t + s.phase, BREEZE, STEP);
        s.cloth.step(STEP);
      }
      if (s.stale) print(s);
      pose(s);
    }
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  function wake() {
    if (running || !visible) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }

  // The pointer brushing past: push the paper near it the way it's moving.
  let px = 0;
  let py = 0;
  let pt = 0;
  host.addEventListener("pointermove", (e) => {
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
      }
    }
    px = x;
    py = y;
    pt = e.timeStamp;
  });
  host.addEventListener("pointerleave", () => (pt = 0));

  // Reprint a sheet when its slip's content changes, and rebuild when the layout does.
  new MutationObserver((records) => {
    for (const s of sheets) if (records.some((r) => s.slip.contains(r.target))) s.stale = true;
  }).observe(list, { subtree: true, childList: true, characterData: true, attributes: true });
  new ResizeObserver(() => build()).observe(list);
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    for (const s of sheets) s.stale = true;
  });
  new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting;
    if (visible) {
      const c = canvas.getBoundingClientRect();
      origin = { left: c.left, top: c.top };
      wake();
    }
  }).observe(canvas);
  // The canvas scrolls with the page; keep the pointer mapping right.
  addEventListener(
    "scroll",
    () => {
      const c = canvas.getBoundingClientRect();
      origin = { left: c.left, top: c.top };
    },
    { passive: true },
  );

  // The ResizeObserver's first call builds the sheets.
}

/** The nearest CSS keyword to a font-stretch percentage, which is all canvas accepts. */
function stretchKeyword(stretch: string): CanvasFontStretch {
  const pct = parseFloat(stretch) || 100;
  const steps: [number, CanvasFontStretch][] = [
    [56.25, "ultra-condensed"],
    [68.75, "extra-condensed"],
    [81.25, "condensed"],
    [93.75, "semi-condensed"],
    [106.25, "normal"],
    [118.75, "semi-expanded"],
    [137.5, "expanded"],
  ];
  return steps.find(([limit]) => pct <= limit)?.[1] ?? "extra-expanded";
}
