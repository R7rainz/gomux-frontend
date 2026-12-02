import { test } from "node:test";
import assert from "node:assert/strict";
import { logParts } from "./logline.ts";

test("a request line is coloured by part, and its text survives whole", () => {
  const line = "09:41:07 GET /healthz 200 0.4ms";
  const parts = logParts(line);
  assert.equal(parts.map((p) => p.text).join(""), line);
  assert.deepEqual(
    parts.filter((p) => p.tone).map((p) => [p.text, p.tone]),
    [
      ["09:41:07", "dim"],
      ["GET", "blue"],
      ["200", "green"],
      ["0.4ms", "dim"],
    ],
  );
  assert.equal(logParts("09:41:09 POST /v1/x 404 1ms")[4]!.tone, "yellow");
  assert.equal(logParts("09:41:09 POST /v1/x 503 1ms")[4]!.tone, "red");
});

test("other lines keep their text, with the time dimmed when there is one", () => {
  assert.deepEqual(logParts("09:41:02 listening on :8080"), [
    { text: "09:41:02", tone: "dim" },
    { text: " listening on :8080" },
  ]);
  assert.deepEqual(logParts("anything else"), [{ text: "anything else" }]);
});
