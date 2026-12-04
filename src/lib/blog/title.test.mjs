import assert from "node:assert/strict";
import { test } from "node:test";

import { blogTitle } from "./title.ts";

const suffix = " | INIT ENERGY";

test("title with the brand when it fits in 60", () => {
  assert.equal(blogTitle("Як вибрати інвертор", suffix), "Як вибрати інвертор | INIT ENERGY");
});

test("without the brand when title + brand is over 60", () => {
  const title = "Як вибрати інвертор для квартири й будинку: потужність і вольти";
  assert.equal(blogTitle(title, suffix), title);
});
