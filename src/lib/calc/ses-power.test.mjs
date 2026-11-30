import assert from "node:assert/strict";
import { test } from "node:test";

import { average, roundMonth, roundYear, stationMonths, stationYear } from "./region-yield.ts";
import { batteryChoices, chargePercent, dailyKwh, fittingConsumption, includedBatteryKwhFor, plantDayKwh, fixedPlantEstimate, maxSavings, neighbours, panelAreaM2, panelsForKw, panelsKwRange, roundDaily, seasonRatio, suggestPlantKw } from "./ses-power.ts";

// Mirrors content/insolation.ts.
const share = [0.0339, 0.0416, 0.0709, 0.0986, 0.1279, 0.1443, 0.1433, 0.1279, 0.0863, 0.0591, 0.0365, 0.0297];
const yields = [1160, 1050, 1270, 1230, 1085, 1125, 1340, 1090, 1120, 1120, 1240, 1200, 1080, 1330, 1320, 1190, 1060, 1100, 1100, 1210, 1360, 1115, 1200, 1110, 1070, 1330];

test("5 kW: 9 panels of 550–570 W, 4.95–5.13 kW, ≈ 23 m² (the owner's brief)", () => {
  assert.equal(panelsForKw(5), 9);
  assert.deepEqual(panelsKwRange(9), { min: 4.95, max: 5.13 });
  assert.equal(panelAreaM2(9), 23);
});

test("panels for the menu mockup: 10 → 18, 30 → 53, 100 → 176", () => {
  assert.equal(panelsForKw(10), 18);
  assert.equal(panelsForKw(30), 53);
  assert.equal(panelsForKw(100), 176);
});

test("5 kW at the national average: ≈ 5 900 a year, ≈ 490 a month, June ≈ 850, December ≈ 170", () => {
  const national = average(yields);
  const year = stationYear(national, 5);
  assert.equal(roundYear(year), 5900);
  assert.equal(roundMonth(year / 12), 490);
  const months = stationMonths(national, share, 5);
  assert.equal(roundMonth(months[5]), 850);
  assert.equal(roundMonth(months[11]), 170);
  assert.deepEqual(fittingConsumption(year), { low: 450, high: 500 });
});

test("savings «up to» = year × tariff, down to 100: ≈ 25 400 ₴ at 4.32", () => {
  const year = stationYear(average(yields), 5);
  assert.equal(maxSavings(year, 4.32), 25400);
});

test("fixed plant, Lviv 450 kWh a month: self-use caps each month, surplus in summer, payback only with a cost", () => {
  const months = stationMonths(1080, share, 5);
  const estimate = fixedPlantEstimate({ months, monthlyKwh: 450, tariff: 4.32 });
  assert.equal(Math.round(estimate.year), 5400);
  assert.equal(Math.round(estimate.coverage), 100);
  // Self-use + surplus = generation; self-use + from grid = consumption.
  assert.ok(Math.abs(estimate.selfUse + estimate.surplus - estimate.year) < 1e-6);
  assert.ok(Math.abs(estimate.selfUse + estimate.fromGrid - 450 * 12) < 1e-6);
  assert.equal(Math.round(estimate.savings / 1000), 18);
  assert.equal(roundYear(estimate.surplus), 1200);
  assert.equal(estimate.paybackYears, null);
  const paid = fixedPlantEstimate({ months, monthlyKwh: 450, tariff: 4.32, cost: 180000 });
  assert.equal(Math.round(paid.paybackYears * 10) / 10, Math.round((180000 / paid.savings) * 10) / 10);
});

test("no consumption: nothing saved, everything is surplus", () => {
  const estimate = fixedPlantEstimate({ months: stationMonths(1080, share, 5), monthlyKwh: 0, tariff: 4.32, cost: 100000 });
  assert.equal(estimate.savings, 0);
  assert.equal(estimate.coverage, 0);
  assert.equal(estimate.paybackYears, null);
});

test("a day: July and December ÷ days, one decimal below 100 — 5 kW ≈ 27,2 / 5,6", () => {
  const months = stationMonths(average(yields), share, 5);
  assert.equal(roundDaily(dailyKwh(months, 6)), 27.2);
  assert.equal(roundDaily(dailyKwh(months, 11)), 5.6);
  assert.equal(roundDaily(dailyKwh(stationMonths(average(yields), share, 20), 6)), 109);
});

test("June ÷ December ≈ 5 times, the same for every power", () => {
  for (const kw of [5, 7, 40]) {
    const months = stationMonths(average(yields), share, kw);
    assert.equal(seasonRatio(months[5], months[11]), 5);
  }
  assert.equal(seasonRatio(100, 0), 0);
});

test("neighbours by power: 5 → only 6, 10 → 9 and 20, 40 → only 30; order of the list does not matter", () => {
  const list = [10, 5, 40, 6, 9, 20, 30, 7, 8].map((kw) => ({ kw }));
  assert.deepEqual(neighbours(list, 5), { prev: undefined, next: { kw: 6 } });
  assert.deepEqual(neighbours(list, 10), { prev: { kw: 9 }, next: { kw: 20 } });
  assert.deepEqual(neighbours(list, 40), { prev: { kw: 30 }, next: undefined });
  assert.deepEqual(neighbours(list, 11), {});
});

test("differences to the next page: 9 → 10 kW is 2 panels and ≈ 100 kWh a month", () => {
  const national = average(yields);
  assert.equal(panelsForKw(10) - panelsForKw(9), 2);
  assert.equal(roundMonth(stationYear(national, 10) / 12) - roundMonth(stationYear(national, 9) / 12), 100);
  assert.equal(panelsForKw(7) - panelsForKw(6), 2);
});

test("size advice: each page's own default consumption fits its own size in Lviv (1 080)", () => {
  const plans = [3, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 30, 40, 50];
  const national = average(yields);
  for (const kw of [5, 6, 7, 8, 9, 10, 20, 30, 40]) {
    const { low } = fittingConsumption(stationYear(national, kw));
    assert.deepEqual(suggestPlantKw(low, 1080, plans), { kw, fits: true }, `${kw} kW at ${low} kWh`);
  }
  // Well above the page: the next size; above every plan: the largest, not fitting.
  assert.deepEqual(suggestPlantKw(950, 1080, plans), { kw: 10, fits: true });
  assert.deepEqual(suggestPlantKw(10000, 1080, plans), { kw: 50, fits: false });
});

test("every power page: the calculator starts at its own «fits» lower bound and the slider covers it", async () => {
  const { sesPowerPages } = await import("../../content/ses-power.ts");
  const national = average(yields);
  for (const page of sesPowerPages) {
    const { low } = fittingConsumption(stationYear(national, page.kw));
    assert.equal(page.consumption.default, low, `${page.kw} kW`);
    assert.ok(page.consumption.min <= low && low <= page.consumption.max, `${page.kw} kW slider`);
    assert.equal(page.faq.length, 3, `${page.kw} kW: three own questions`);
    assert.equal(page.audience.uk.length, 3);
    assert.equal(page.audience.en.length, 3);
    // Up to 10 kW an optional battery (≈ 5 for 5–7 kW, ≈ 16 for 8–10), above it one in the kit (≈ 16 per 10 kW).
    if (page.kw > 10) {
      assert.equal(page.includedBatteryKwh, includedBatteryKwhFor(page.kw), `${page.kw} kW included`);
      assert.equal(page.defaultBatteryKwh, undefined);
    } else {
      assert.equal(page.defaultBatteryKwh, page.kw <= 7 ? 5 : 16, `${page.kw} kW default battery`);
      assert.equal(page.includedBatteryKwh, undefined);
    }
  }
});

test("battery included above 10 kW: ≈ 16 kWh for every 10 kW (20 → 32, 30 → 48, 40 → 64)", () => {
  assert.equal(includedBatteryKwhFor(20), 32);
  assert.equal(includedBatteryKwhFor(30), 48);
  assert.equal(includedBatteryKwhFor(40), 64);
});

test("battery choices: optional up to 10 kW, around the included size above it (never none)", () => {
  assert.deepEqual(batteryChoices(10, 0).map((c) => c.small * 5 + c.big * 16), [0, 5, 16, 32]);
  assert.deepEqual(batteryChoices(40, 4).map((c) => c.big * 16), [32, 48, 64, 80]);
  assert.deepEqual(batteryChoices(20, 2).map((c) => c.big * 16), [16, 32, 48, 64]);
});

test("a day of sun vs the battery: 10 kW July ≈ 54 kWh fills 16 kWh, December ≈ 11 kWh is ≈ 70 %", () => {
  const national = average(yields);
  const july = plantDayKwh(10, national, share, 6);
  const december = plantDayKwh(10, national, share, 11);
  assert.equal(roundDaily(july), 54.4);
  assert.equal(roundDaily(december), 11.3);
  assert.equal(chargePercent(july, 16.07), 100);
  assert.equal(chargePercent(december, 16.07), 70);
  assert.equal(chargePercent(10, 0), 0);
  // 40 kW with ≈ 64 kWh (4 × 16.07): July fills it, December ≈ 70 %.
  assert.equal(chargePercent(plantDayKwh(40, national, share, 11), 4 * 16.07), 70);
});
