import { test } from "node:test";
import assert from "node:assert/strict";
import { nestHeadings } from "./nest.ts";

test("headings move down a level and their ids get the doc's id", () => {
  assert.equal(
    nestHeadings('<h2 id="packages">Packages</h2><h3 id="ids">IDs</h3>', "architecture"),
    '<h3 id="architecture-packages">Packages</h3><h4 id="architecture-ids">IDs</h4>',
  );
});

test("headings without an id, or with other attributes, still move down", () => {
  assert.equal(nestHeadings("<h3>Pick tmux when</h3>", "comparison"), "<h4>Pick tmux when</h4>");
  assert.equal(
    nestHeadings('<h2 class="x" id="a"><code>gomux new</code></h2>', "commands"),
    '<h3 class="x" id="commands-a"><code>gomux new</code></h3>',
  );
});

test("other tags, deeper headings and escaped text are left alone", () => {
  const html = '<h4 id="deep">Deep</h4><header>x</header><hr><p>&lt;h2 id="no"&gt;</p>';
  assert.equal(nestHeadings(html, "faq"), html);
});
