/**
 * What every scene in the 3D layer shares: how the page maps onto the scene,
 * and the easing it moves with.
 */
import type { Object3D, Texture } from "three";
import type { Tokens } from "./paint";

export const FOV = 40;
/** World units across the screen's width on the z = 0 plane. */
export const SPAN = 14.72;

/** One frame's facts about the page. ppu: CSS pixels per world unit on the z = 0 plane. */
export type View = { now: number; vw: number; vh: number; ppu: number; scrollY: number };
/** busy: still moving on its own, so draw another frame. */
export type Pose = { busy: boolean };
export type Part = { object: Object3D; pose(view: View): Pose };
/** env: the soft room light the solid things reflect. */
export type Kit = { t: Tokens; anisotropy: number; env: Texture | null };

export const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const easeOut = (x: number) => 1 - (1 - clamp(x)) ** 4;
export const smooth = (from: number, to: number, x: number) => {
  const t = clamp((x - from) / (to - from));
  return t * t * (3 - 2 * t);
};

/** Where a box on the page sits in the scene: its centre on the z = 0 plane, and its height in world units. */
export const anchor = (rect: DOMRect, view: View) => ({
  x: (rect.left + rect.width / 2 - view.vw / 2) / view.ppu,
  y: (view.vh / 2 - (rect.top + rect.height / 2)) / view.ppu,
  size: rect.height / view.ppu,
});

/** How far a box has travelled through the screen: 0 as its top comes in at the bottom, 1 as its bottom leaves at the top. */
export const through = (rect: DOMRect, view: View) => clamp((view.vh - rect.top) / (view.vh + rect.height));

/**
 * Eases `value` towards `target` over about `ms`, frame-rate independent.
 * Returns the new value; it lands exactly once close enough, so a scene can stop asking for frames.
 */
export function approach(value: number, target: number, dt: number, ms = 260) {
  const next = target + (value - target) * Math.exp(-dt / ms);
  return Math.abs(next - target) < 0.002 ? target : next;
}
