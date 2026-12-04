import assert from "node:assert/strict";
import { test } from "node:test";

import { average, roundYear, stationYear } from "../calc/region-yield.ts";
import { panelsForKw } from "../calc/ses-power.ts";
import { fillSes } from "./placeholders.ts";

// Mirrors content/insolation.ts (as in calc/ses-power.test.mjs).
const yields = [1160, 1050, 1270, 1230, 1085, 1125, 1340, 1090, 1120, 1120, 1240, 1200, 1080, 1330, 1320, 1190, 1060, 1100, 1100, 1210, 1360, 1115, 1200, 1110, 1070, 1330];
const pages = [5, 10];
const valuesFor = (kw) =>
  pages.includes(kw) ? { panels: panelsForKw(kw), year: roundYear(stationYear(average(yields), kw)), area: 0, month: 0, june: 0, december: 0, fitsLow: 0, fitsHigh: 0, least: 0, most: 0, ratio: 0, savings: 0 } : undefined;
const uk = (value) => new Intl.NumberFormat("uk-UA", { maximumFractionDigits: 2 }).format(value);

test("{ses.5.panels} = 9, {ses.10.panels} = 18, {ses.5.year} = 5 900", () => {
  assert.equal(fillSes("{ses.5.panels}", valuesFor, uk), "9");
  assert.equal(fillSes("{ses.10.panels}", valuesFor, uk), "18");
  assert.equal(fillSes("{ses.5.year}", valuesFor, uk), uk(5900));
  assert.equal(fillSes("{ses.5.year}", valuesFor, uk).replace(/\s/g, " "), "5 900");
});

test("unknown size or field is left for the parser to report", () => {
  assert.equal(fillSes("{ses.7.panels}", valuesFor, uk), "{ses.7.panels}");
  assert.equal(fillSes("{ses.5.colour}", valuesFor, uk), "{ses.5.colour}");
});
