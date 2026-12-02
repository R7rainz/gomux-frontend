import { test } from "node:test";
import assert from "node:assert/strict";
import { Cloth } from "./cloth.ts";

test("a pushed ticket swings, then hangs straight again, held by its top edge", () => {
  const cloth = new Cloth(180, 280);
  const rest = cloth.pos.slice();

  cloth.push(90, 250, 90, 6, 0, -8);
  let moved = 0;
  for (let i = 0; i < 30; i++) moved = Math.max(moved, cloth.step(1 / 60));
  assert.ok(moved > 1, "the push moved the paper");

  for (let i = 0; i < 600; i++) cloth.step(1 / 60);
  for (let i = 0; i < rest.length; i++) {
    assert.ok(Number.isFinite(cloth.pos[i]), "no particle blew up");
    assert.ok(Math.abs(cloth.pos[i] - rest[i]) < 0.5, `particle ${Math.floor(i / 3)} is back at rest`);
  }
  for (let i = 0; i < cloth.cols * 3; i++) assert.equal(cloth.pos[i], rest[i], "the top row never moved");
});
