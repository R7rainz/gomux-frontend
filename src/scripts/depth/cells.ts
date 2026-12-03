/**
 * A pane is your terminal: behind the chapter's heading, one pane of 80 by 24
 * character cells, a prompt and a cursor in the first row. As the chapter
 * scrolls in, the pane comes towards you and turns to face you, until its
 * cells fill the view and it fades.
 */
import { Mesh, MeshBasicMaterial, PlaneGeometry } from "three";
import { paint } from "./paint";
import { SPAN, smooth, through, type Kit, type Part, type View } from "./view";

const COLS = 80;
const ROWS = 24;
const CW = 24; // texture pixels a cell: 1 by 2, like a terminal's
const CH = 48;
const PEAK = 0.3; // it sits behind the heading

export function cells(kit: Kit): Part | null {
  const head = document.querySelector<HTMLElement>("#bare-terminal .section-head");
  if (!head) return null;
  const { t } = kit;

  const w = SPAN * 0.6;
  const h = (w * ROWS * CH) / (COLS * CW);
  const map = paint(kit, COLS * CW, ROWS * CH, 1, (g) => {
    const width = COLS * CW;
    // One dot a cell, softer towards the edges so the pane reads as a thing, not a pattern.
    // No outline: at this angle it would pass for a crooked rule on the page.
    g.fillStyle = t.text3;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const dx = (c + 0.5) / COLS - 0.5;
        const dy = (r + 0.5) / ROWS - 0.5;
        g.globalAlpha = 1 - 0.75 * Math.min(1, (dx * dx + dy * dy) * 3.2);
        g.beginPath();
        g.arc(c * CW + CW / 2, r * CH + CH / 2, 2.2, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.globalAlpha = 1;
    // The first row: the cells hold a prompt and a cursor.
    g.font = `${CW * 1.62}px ${t.mono}`;
    g.clearRect(0, 0, width, CH);
    const prompt = [
      { text: "~/code/api", color: t.blue },
      { text: " ❯ ", color: t.green },
    ];
    let x = CW / 2;
    for (const part of prompt) {
      g.fillStyle = part.color;
      g.fillText(part.text, x, CH / 2);
      x += g.measureText(part.text).width;
    }
    g.fillStyle = t.fg;
    g.fillRect(Math.ceil(x / CW) * CW, 4, CW, CH - 8);
  });
  const material = new MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity: 0 });
  const pane = new Mesh(new PlaneGeometry(w, h), material);

  return {
    object: pane,
    pose(view: View) {
      const rect = head.getBoundingClientRect();
      const progress = through(rect, view);
      const presence = PEAK * smooth(0.12, 0.32, progress) * (1 - smooth(0.55, 0.78, progress));
      pane.visible = presence > 0;
      if (!pane.visible) return { busy: false };
      const near = smooth(0.12, 0.8, progress);
      pane.position.set(0, (view.vh / 2 - (rect.top + rect.height / 2)) / view.ppu, -10 + 22 * near);
      pane.rotation.set(0.12 * (1 - near), 0.32 * (1 - near), 0);
      material.opacity = presence;
      return { busy: false };
    },
  };
}
