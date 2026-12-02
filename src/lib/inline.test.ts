import { test } from "node:test";
import assert from "node:assert/strict";
import { inline } from "./inline.ts";

test("backticks become code, and HTML in the text stays text", () => {
  assert.equal(inline("run `gomux new`"), "run <code>gomux new</code>");
  assert.equal(inline(`<b>"a" & b</b>`), "&lt;b&gt;&quot;a&quot; &amp; b&lt;/b&gt;");
  assert.equal(inline("`<script>`"), "<code>&lt;script&gt;</code>");
});
