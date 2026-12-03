/**
 * Why: the three sessions from the demo above (api, web, notes) as plates in
 * a stack, each still running. As the chapter scrolls by, the plates part and
 * the stack turns a little, beside the prose, in the space under it.
 */
import { Group, Mesh, MeshBasicMaterial, PlaneGeometry } from "three";
import { backdropPanes } from "../../data/backdrop";
import { paint, print, sheet } from "./paint";
import { anchor, smooth, through, type Kit, type Part, type View } from "./view";

// In slot heights: the slot is 1 tall.
const PW = 1.1;
const PD = 0.7;
const PX = 820;
const PEAK = 0.85;

const plates = [
  { name: "api", dir: "~/code/api", lines: backdropPanes[1], once: false },
  { name: "web", dir: "~/code/web", lines: backdropPanes[2], once: false },
  { name: "notes", dir: "~", lines: ["$ ls", "notes.md  todo.md", "$ nvim todo.md"], once: true },
];

export function sessions(kit: Kit): Part | null {
  const slot = document.querySelector<HTMLElement>('[data-scene="sessions"]');
  if (!slot) return null;
  const { t } = kit;

  const stack = new Group();
  const meshes = plates.map((plate) => {
    const map = paint(kit, PW, PD, PX, (g, width, height) => {
      sheet(g, width, height, t.paper, t.text3, 3);
      const pad = 0.05 * PX;
      const head = 0.075 * PX;
      g.font = `${0.044 * PX}px ${t.mono}`;
      g.fillStyle = t.text;
      g.fillText(plate.name, pad, head);
      g.fillStyle = t.dim;
      g.fillText(plate.dir, pad + g.measureText(plate.name).width + 0.04 * PX, head);
      g.textAlign = "right";
      g.fillStyle = t.accent;
      g.fillText("running", width - pad, head);
      g.textAlign = "left";
      g.fillStyle = t.text3;
      g.fillRect(0, 0.13 * PX, width, 2);
      g.font = `${0.032 * PX}px ${t.mono}`;
      print(g, t, plate.lines, pad, 0.16 * PX, 0.054 * PX, height - 0.03 * PX, plate.once);
    });
    const material = new MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity: 0 });
    const mesh = new Mesh(new PlaneGeometry(PW, PD), material);
    mesh.rotation.x = -Math.PI / 2; // lying flat, face up
    stack.add(mesh);
    return { mesh, material };
  });
  const object = new Group();
  object.add(stack);

  return {
    object,
    pose(view: View) {
      const rect = slot.getBoundingClientRect();
      const progress = through(rect, view);
      const presence = PEAK * (1 - smooth(0.82, 0.98, progress));
      object.visible = rect.height > 0 && progress > 0.06 && presence > 0;
      if (!object.visible) return { busy: false };
      const { x, y, size } = anchor(rect, view);
      object.position.set(x, y, 0);
      object.scale.setScalar(size);
      const spread = smooth(0.12, 0.5, progress);
      const gap = 0.07 + 0.22 * spread;
      stack.rotation.set(0.62 - 0.1 * progress, -0.7 + 0.35 * progress, 0);
      meshes.forEach(({ mesh, material }, i) => {
        mesh.position.y = (1 - i) * gap;
        material.opacity = presence * smooth(0.06 + i * 0.05, 0.28 + i * 0.05, progress);
      });
      return { busy: false };
    },
  };
}
