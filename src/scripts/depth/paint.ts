/**
 * Textures for the 3D layer, painted on 2D canvases in the page's own tokens
 * and fonts, so the scenes match the rest of the page.
 */
import { CanvasTexture, SRGBColorSpace } from "three";
import type { Kit } from "./view";

export function tokens() {
  const css = getComputedStyle(document.documentElement);
  const get = (name: string) => css.getPropertyValue(name).trim();
  return {
    bg: get("--bg"),
    paper: get("--bg-2"),
    panel: get("--panel"),
    text: get("--text"),
    text2: get("--text-2"),
    text3: get("--text-3"),
    accent: get("--accent"),
    fg: get("--t-fg"),
    dim: get("--t-dim"),
    green: get("--t-green"),
    blue: get("--t-blue"),
    mono: get("--term"),
    sans: get("--sans"),
  };
}
export type Tokens = ReturnType<typeof tokens>;

/** A texture `w` by `h` world units, at `px` texture pixels a unit, painted by `draw`. */
export function paint(
  kit: Kit,
  w: number,
  h: number,
  px: number,
  draw: (g: CanvasRenderingContext2D, width: number, height: number) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * px);
  canvas.height = Math.round(h * px);
  const g = canvas.getContext("2d")!;
  g.textBaseline = "middle";
  draw(g, canvas.width, canvas.height);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = kit.anisotropy;
  return texture;
}

/** A pane's face: its paper and a hairline edge in `edge`. */
export function sheet(g: CanvasRenderingContext2D, width: number, height: number, fill: string, edge: string, line = 2) {
  g.fillStyle = fill;
  g.fillRect(0, 0, width, height);
  g.strokeStyle = edge;
  g.lineWidth = line;
  g.strokeRect(line / 2, line / 2, width - line, height - line);
}

/**
 * Terminal output from `top` down to `bottom`: prompts in green, commands bright, output dim.
 * `lines` repeat until the space is full, unless `once`.
 */
export function print(
  g: CanvasRenderingContext2D,
  t: Tokens,
  lines: string[],
  x: number,
  top: number,
  lead: number,
  bottom: number,
  once = false,
) {
  for (let i = 0, y = top + lead / 2; y + lead / 2 <= bottom && (!once || i < lines.length); i++, y += lead) {
    const line = lines[i % lines.length];
    if (line.startsWith("$ ")) {
      g.fillStyle = t.green;
      g.fillText("$", x, y);
      g.fillStyle = t.fg;
      g.fillText(line.slice(1), x + g.measureText("$").width, y);
    } else {
      g.fillStyle = t.dim;
      g.fillText(line, x, y);
    }
  }
}
