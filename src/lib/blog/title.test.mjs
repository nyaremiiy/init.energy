import assert from "node:assert/strict";
import { test } from "node:test";

import { blogTitle } from "./title.ts";

const suffix = " — блог INIT ENERGY";

test("title with the brand when it fits in 60", () => {
  assert.equal(blogTitle("Як вибрати інвертор", suffix), "Як вибрати інвертор — блог INIT ENERGY");
});

test("without the brand when only the title fits", () => {
  const title = "Як вибрати інвертор для квартири й будинку";
  assert.equal(blogTitle(title, suffix), title);
});

test("a title over 60 is cut at a word, ≤ 60 with «…»", () => {
  const title = "Як вибрати інвертор для квартири, приватного будинку й дачі без помилок";
  const result = blogTitle(title, suffix);
  assert.ok([...result].length <= 60, result);
  assert.ok(result.endsWith("…"));
  assert.ok(title.startsWith(result.slice(0, -1)));
});
