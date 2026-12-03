/**
 * Why: the three sessions from the demo above (api, web, notes) as their
 * windows, lying in a stack, each still running. As the chapter scrolls by,
 * the windows part and the stack turns a little, beside the prose, in the
 * space under it.
 */
import { Group } from "three";
import { pane, windowScreen } from "./pane";
import { API, NOTES, WEB } from "./world";
import { anchor, smooth, through, type Kit, type Part, type View } from "./view";

// In slot heights: the slot is 1 tall.
const PW = 1.1;
const PD = PW / 1.6;
const PEAK = 1;

export function sessions(kit: Kit): Part | null {
  const slot = document.querySelector<HTMLElement>('[data-scene="sessions"]');
  if (!slot) return null;

  const stack = new Group();
  const plates = [API, WEB, NOTES].map((win) => {
    const plate = pane(kit, windowScreen(kit, win, PW, PD, 760), PW, PD, 0.03, 0.85);
    plate.object.rotation.x = -Math.PI / 2; // lying flat, face up
    stack.add(plate.object);
    return plate;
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
      plates.forEach((plate, i) => {
        plate.object.position.y = (1 - i) * gap;
        plate.fade(presence * smooth(0.06 + i * 0.05, 0.28 + i * 0.05, progress));
      });
      return { busy: false };
    },
  };
}
