/**
 * A sheet of paper hanging from its top edge, simulated as a grid of particles:
 * Verlet integration with distance constraints. Units are CSS pixels, y points
 * down and z points toward the viewer. The top row is held by the rail.
 *
 * Instead of gravity, each particle is pulled back toward the flat sheet, the
 * way stiff paper springs back. Gravity would make the sheet sag and stretch the
 * ticket printed on it; this way it comes to rest at exactly its own size.
 */
export class Cloth {
  readonly cols: number;
  readonly rows: number;
  /** x, y, z of each particle, row by row from the top. */
  readonly pos: Float32Array;
  private readonly prev: Float32Array;
  private readonly rest: Float32Array;
  /** Pairs of particle indices, their rest length, and how firmly they hold it. */
  private readonly links: { a: number; b: number; length: number; stiffness: number }[] = [];

  constructor(width: number, height: number, cols = 12, rows = 20) {
    this.cols = cols;
    this.rows = rows;
    this.pos = new Float32Array(cols * rows * 3);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = (r * cols + c) * 3;
        this.pos[i] = (c * width) / (cols - 1);
        this.pos[i + 1] = (r * height) / (rows - 1);
      }
    }
    this.prev = this.pos.slice();
    this.rest = this.pos.slice();

    const link = (c1: number, r1: number, c2: number, r2: number, stiffness: number) => {
      if (c2 >= cols || r2 >= rows || c2 < 0) return;
      const a = r1 * cols + c1;
      const b = r2 * cols + c2;
      this.links.push({ a, b, length: this.distance(a, b), stiffness });
    };
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        link(c, r, c + 1, r, 1); // the sheet doesn't stretch
        link(c, r, c, r + 1, 1);
        link(c, r, c + 1, r + 1, 0.8); // or shear
        link(c, r, c - 1, r + 1, 0.8);
        link(c, r, c + 2, r, 0.6); // and resists bending: it curves, it doesn't crease
        link(c, r, c, r + 2, 0.6);
      }
    }
  }

  private distance(a: number, b: number): number {
    const p = this.pos;
    return Math.hypot(p[b * 3] - p[a * 3], p[b * 3 + 1] - p[a * 3 + 1], p[b * 3 + 2] - p[a * 3 + 2]);
  }

  /**
   * Give the particles within `radius` of (x, y) a velocity, in pixels per step,
   * fading toward the edge of the radius: a pointer brushing past.
   */
  push(x: number, y: number, radius: number, vx: number, vy: number, vz: number): void {
    for (let i = this.cols * 3; i < this.pos.length; i += 3) {
      const d = Math.hypot(this.pos[i] - x, this.pos[i + 1] - y);
      if (d >= radius) continue;
      const f = 1 - d / radius;
      this.prev[i] -= vx * f;
      this.prev[i + 1] -= vy * f;
      this.prev[i + 2] -= vz * f;
    }
  }

  /**
   * A draft through the pass: a gentle, shifting push toward and away from the
   * viewer, strongest at the free bottom edge, barely anything at the top.
   * `strength` is in px/s²; call it before each `step` with the same `dt`.
   */
  breeze(time: number, strength: number, dt: number): void {
    const width = this.rest[(this.cols - 1) * 3]!;
    const height = this.rest[this.rest.length - 2]!;
    for (let i = this.cols * 3; i < this.pos.length; i += 3) {
      const x = this.rest[i]! / width;
      const y = this.rest[i + 1]! / height;
      const reach = y * y;
      const az = strength * reach * (0.65 * Math.sin(time * 1.3 + x * 2.2) + 0.35 * Math.sin(time * 2.9 + y * 3.1 + x));
      const ax = strength * 0.3 * reach * Math.sin(time * 0.8 + 1.7);
      this.pos[i] += ax * dt * dt;
      this.pos[i + 2] += az * dt * dt;
    }
  }

  /** Advance by `dt` seconds. Returns how far the fastest particle moved. */
  step(dt: number): number {
    const SPRING = 45; // per second squared: how hard the paper springs back flat
    const DAMPING = 0.975; // air: thermal paper is light
    const p = this.pos;
    let fastest = 0;
    for (let i = this.cols * 3; i < p.length; i += 3) {
      for (let k = 0; k < 3; k++) {
        const v = (p[i + k] - this.prev[i + k]) * DAMPING;
        this.prev[i + k] = p[i + k];
        p[i + k] += v + SPRING * (this.rest[i + k] - p[i + k]) * dt * dt;
        fastest = Math.max(fastest, Math.abs(v));
      }
    }
    for (let iteration = 0; iteration < 8; iteration++) {
      for (const { a, b, length, stiffness } of this.links) {
        const ia = a * 3;
        const ib = b * 3;
        const dx = p[ib] - p[ia];
        const dy = p[ib + 1] - p[ia + 1];
        const dz = p[ib + 2] - p[ia + 2];
        const d = Math.hypot(dx, dy, dz) || 1e-6;
        const shift = ((d - length) / d) * 0.5 * stiffness;
        // The rail holds the top row: it never moves, so its partner takes the whole correction.
        const wa = a < this.cols ? 0 : b < this.cols ? 2 : 1;
        const wb = b < this.cols ? 0 : a < this.cols ? 2 : 1;
        p[ia] += dx * shift * wa;
        p[ia + 1] += dy * shift * wa;
        p[ia + 2] += dz * shift * wa;
        p[ib] -= dx * shift * wb;
        p[ib + 1] -= dy * shift * wb;
        p[ib + 2] -= dz * shift * wb;
      }
    }
    return fastest;
  }
}
