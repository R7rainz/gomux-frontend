/**
 * Where it stands: the phases as tiles along a road into the distance,
 * shipped ones in green. The road sits under the progress meter, which stays
 * put while the phases scroll by, and it travels with them: the phase being
 * read is the nearest tile.
 */
import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Group,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
} from "three";
import { paint } from "./paint";
import { anchor, clamp, smooth, through, type Kit, type Part, type View } from "./view";

// In slot heights: the slot is 1 tall.
const TILE = 0.2;
const STEP = 0.34; // between tiles, along the road
const PX = 600;
const PEAK = 0.95;
const FAR = 5.5; // phases ahead that are still shown

export function road(kit: Kit): Part | null {
  const slot = document.querySelector<HTMLElement>('[data-scene="road"]');
  const board = slot?.closest<HTMLElement>(".board");
  const stops = [...document.querySelectorAll<HTMLElement>("#status .stop")];
  if (!slot || !board || stops.length === 0) return null;
  const { t } = kit;

  const path = new Group();
  const tiles = stops.map((stop, i) => {
    const status = ["shipped", "underway"].find((s) => stop.classList.contains(s)) ?? "planned";
    const n = stop.querySelector(".n")?.textContent?.trim() ?? "";
    const color = status === "shipped" ? t.accent : status === "underway" ? t.text : t.text3;
    const map = paint(kit, TILE, TILE, PX, (g, width, height) => {
      if (status !== "planned") {
        g.fillStyle = status === "shipped" ? t.accent : t.panel;
        g.globalAlpha = status === "shipped" ? 0.22 : 1;
        g.fillRect(0, 0, width, height);
        g.globalAlpha = 1;
      }
      g.strokeStyle = color;
      g.lineWidth = 3;
      g.strokeRect(1.5, 1.5, width - 3, height - 3);
      g.font = `${0.08 * PX}px ${t.mono}`;
      g.textAlign = "center";
      g.fillStyle = color;
      g.fillText(n, width / 2, height / 2);
    });
    const material = new MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity: 0 });
    const mesh = new Mesh(new PlaneGeometry(TILE, TILE), material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.z = -i * STEP;
    path.add(mesh);
    return material;
  });

  // The road itself: a hairline from the phase being read, fading out a few phases ahead.
  // It stays put while the tiles travel along it.
  const ink = new Color(t.text3);
  const line = new Line(
    new BufferGeometry()
      .setAttribute("position", new Float32BufferAttribute([0, 0, STEP * 0.5, 0, 0, -STEP * 2.5, 0, 0, -STEP * FAR], 3))
      .setAttribute("color", new Float32BufferAttribute([...ink.toArray(), 1, ...ink.toArray(), 1, ...ink.toArray(), 0], 4)),
    new LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0 }),
  );

  const ground = new Group();
  ground.add(path, line);
  const object = new Group();
  object.add(ground);

  return {
    object,
    pose(view: View) {
      const box = board.getBoundingClientRect();
      const progress = through(box, view);
      const presence = PEAK * smooth(0.04, 0.16, progress) * (1 - smooth(0.88, 0.98, progress));
      const rect = slot.getBoundingClientRect();
      object.visible = presence > 0 && rect.height > 0;
      if (!object.visible) return { busy: false };

      // Where along the road the reader is: between the two phases either side of the middle of the screen.
      const middle = view.vh * 0.45;
      const centres = stops.map((s) => {
        const r = s.getBoundingClientRect();
        return r.top + r.height / 2;
      });
      let at = 0;
      if (middle >= centres[centres.length - 1]) at = centres.length - 1;
      else if (middle > centres[0]) {
        const i = centres.findIndex((c) => c > middle) - 1;
        at = i + (middle - centres[i]) / (centres[i + 1] - centres[i]);
      }

      const { x, y, size } = anchor(rect, view);
      object.position.set(x, y, 0);
      object.scale.setScalar(size);
      // The road leaves from the front of the slot and heads away to the right.
      ground.position.set(-0.05, -0.36, 0.1);
      ground.rotation.set(0.42, 0.28, 0);
      path.position.z = at * STEP;
      // Phases behind fade quickly; phases ahead fade into the distance.
      const shown = (ahead: number) => presence * clamp(1 + ahead * 0.7) * (1 - smooth(2.5, FAR, ahead));
      tiles.forEach((material, i) => (material.opacity = shown(i - at)));
      line.material.opacity = presence * 0.6;
      return { busy: false };
    },
  };
}
