/**
 * Numbers of the «solar plant by power» pages (/cec/5-kvt/ …): panels, area,
 * savings and the fixed-power calculator. Pure, no imports — tested in
 * ses-power.test.mjs. Generation itself comes from region-yield.ts
 * (`stationYear`, `stationMonths`) and savings use the same rule as the
 * payback calculator (ses-core.ts, step 5): energy used on site × tariff.
 */

/** Panels engineers install now (owner, 2026-11-27), W. */
export const PANEL_W = { min: 550, max: 570 } as const;

/** Footprint of one 550–570 W panel, m² (≈ 2.28 × 1.13 m) — an estimate, more with spacing. */
export const PANEL_AREA_M2 = 2.6;

/** Panels for a plant: power ÷ the largest panel, rounded up (5 kW → 9). */
export function panelsForKw(kw: number): number {
  return Math.ceil((kw * 1000) / PANEL_W.max);
}

/** Power range of those panels, kW (9 → 4.95–5.13). */
export function panelsKwRange(panels: number): { min: number; max: number } {
  return { min: (panels * PANEL_W.min) / 1000, max: (panels * PANEL_W.max) / 1000 };
}

/** Panel area, whole m² (9 → 23). */
export function panelAreaM2(panels: number): number {
  return Math.round(panels * PANEL_AREA_M2);
}

/** «Up to» savings when all the energy is used on site: year × tariff, down to 100. */
export function maxSavings(yearKwh: number, tariff: number): number {
  return Math.floor((yearKwh * tariff) / 100) * 100;
}

/** The nearest «round» step: 1, 2 or 5 × 10ⁿ (196 → 200, 1 962 → 2 000, 5 886 → 5 000). */
export function niceStep(value: number): number {
  if (value <= 0) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const candidates = [1, 2, 5, 10].map((factor) => factor * magnitude);
  return candidates.reduce((best, item) => (Math.abs(item - value) < Math.abs(best - value) ? item : best));
}

/**
 * Step of «підходить» and of the calculator slider: 50 kWh while the plant gives
 * less than 5 000 kWh a month (5–50 kW, unchanged), above it a round ≈ 2 % of
 * the month — so 1 MW reads «98 000–100 000», not «98 050–98 100».
 */
export function fitsStep(monthKwh: number): number {
  return monthKwh < 5000 ? 50 : Math.max(50, niceStep(monthKwh * 0.02));
}

/** Monthly consumption the plant covers over a year: [low, high] in steps of 50 (5 900 kWh → 450–500). */
export function fittingConsumption(yearKwh: number, step = fitsStep(yearKwh / 12)): { low: number; high: number } {
  const low = Math.floor(yearKwh / 12 / step) * step;
  return { low, high: low + step };
}

export type FixedPlantEstimate = {
  months: number[];
  year: number;
  /** Generation as a share of the yearly consumption, %. */
  coverage: number;
  /** Energy used on site (each month capped by consumption), kWh a year. */
  selfUse: number;
  savings: number;
  /** Generation above consumption (summer), kWh a year — can be sold. */
  surplus: number;
  /** Consumption the plant does not cover (winter), kWh a year — from the grid. */
  fromGrid: number;
  paybackYears: number | null;
};

/** The calculator on a power page: the plant size is fixed by the page. */
export function fixedPlantEstimate(input: {
  months: number[];
  monthlyKwh: number;
  tariff: number;
  cost?: number;
}): FixedPlantEstimate {
  const monthly = Math.max(0, input.monthlyKwh);
  const tariff = Math.max(0, input.tariff);
  const year = input.months.reduce((sum, value) => sum + value, 0);
  const selfUse = input.months.reduce((sum, value) => sum + Math.min(value, monthly), 0);
  const surplus = input.months.reduce((sum, value) => sum + Math.max(0, value - monthly), 0);
  const fromGrid = input.months.reduce((sum, value) => sum + Math.max(0, monthly - value), 0);
  const savings = selfUse * tariff;
  const paybackYears = input.cost && input.cost > 0 && savings > 0 ? input.cost / savings : null;
  return {
    months: input.months,
    year,
    coverage: monthly > 0 ? (year / (monthly * 12)) * 100 : 0,
    selfUse,
    savings,
    surplus,
    fromGrid,
    paybackYears,
  };
}

/** Days in each month (a non-leap year): monthly output ÷ days = output a day. */
export const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;

/** Output a day, kWh: one decimal below 100 (27.2, 5.6), whole from 100 (109). */
export function roundDaily(kwh: number): number {
  return kwh < 100 ? Math.round(kwh * 10) / 10 : Math.round(kwh);
}

/** Average output a day in a month (index 0–11), kWh, not rounded. */
export function dailyKwh(months: number[], index: number): number {
  return months[index] / DAYS_IN_MONTH[index];
}

/** How many times June gives more than December, whole (≈ 5). */
export function seasonRatio(june: number, december: number): number {
  return december > 0 ? Math.round(june / december) : 0;
}

/** The previous and the next item by power (kW), whatever the order of the list. */
export function neighbours<T extends { kw: number }>(list: readonly T[], kw: number): { prev?: T; next?: T } {
  const sorted = list.toSorted((a, b) => a.kw - b.kw);
  const index = sorted.findIndex((item) => item.kw === kw);
  if (index === -1) return {};
  return { prev: sorted[index - 1], next: sorted[index + 1] };
}

/**
 * Size advice of a power page: the smallest plant that covers at least
 * `share` of the yearly consumption (90 %). A plant a few per cent short of
 * the bill still «fits» — otherwise the 6 kW page in Lviv (yield 1 080) would
 * send its own default 550 kWh to 7 kW. The largest plan when nothing fits.
 */
export function suggestPlantKw(monthlyKwh: number, yieldPerKw: number, plans: readonly number[], share = 0.9): { kw: number; fits: boolean } {
  const sorted = plans.toSorted((a, b) => a - b);
  const needed = (Math.max(0, monthlyKwh) * 12 * share) / yieldPerKw;
  const plan = sorted.find((kw) => kw >= needed);
  return plan === undefined ? { kw: sorted[sorted.length - 1], fits: false } : { kw: plan, fits: true };
}

/** From this power on a battery is part of the kit (owner, 2026-11-30); up to it the battery is optional. */
export const BATTERY_INCLUDED_FROM_KW = 10;

/**
 * Battery included in a plant above 10 kW by default: ≈ 16 kWh for every 10 kW
 * (20 → 32, 30 → 48, 40 → 64). TODO(content): confirm the rule with the engineers.
 */
export function includedBatteryKwhFor(kw: number, step = 16): number {
  return Math.max(1, Math.round(kw / 10)) * step;
}

/** Average output of a plant on a day of a month (index 0–11), kWh, not rounded. */
export function plantDayKwh(kw: number, yieldPerKw: number, monthlyShare: readonly number[], index: number): number {
  return (kw * yieldPerKw * monthlyShare[index]) / DAYS_IN_MONTH[index];
}

/** How much of a battery one day of sun fills, % (whole, at most 100). */
export function chargePercent(dayKwh: number, capacityKwh: number): number {
  return capacityKwh > 0 ? Math.min(100, Math.round((dayKwh / capacityKwh) * 100)) : 0;
}

/**
 * Battery choices of a power plant page, as counts of battery units:
 * up to 10 kW — none, one small (≈ 5 kWh), one or two big (≈ 16 / 32 kWh);
 * above 10 kW — four sizes around the included count of big units, never none.
 */
export function batteryChoices(kw: number, includedBig: number): { small: number; big: number }[] {
  if (kw <= BATTERY_INCLUDED_FROM_KW) {
    return [
      { small: 0, big: 0 },
      { small: 1, big: 0 },
      { small: 0, big: 1 },
      { small: 0, big: 2 },
    ];
  }
  const first = Math.max(1, includedBig - 2);
  return [0, 1, 2, 3].map((offset) => ({ small: 0, big: first + offset }));
}

/**
 * The consumption slider of a page without its own range (50 kW and up): from
 * ≈ half the lower bound of «підходить» to ≈ twice the upper one, in the same
 * round step, starting at the lower bound (owner's brief 2026-12-02).
 */
export function consumptionRangeFor(fits: { low: number; high: number }): { min: number; max: number; step: number; default: number } {
  const step = fits.high - fits.low;
  return {
    min: Math.max(step, Math.floor((fits.low * 0.5) / step) * step),
    max: Math.ceil((fits.high * 2) / step) * step,
    step,
    default: fits.low,
  };
}

/** From this output a year the text shows MWh: «≈ 118 МВт·год», not «≈ 117 700 кВт·год». */
export const MWH_FROM_KWH = 100_000;

/** Energy for text: kWh below 100 000, whole MWh from it. */
export function energyUnit(kwh: number): { value: number; unit: "kWh" | "MWh" } {
  return kwh >= MWH_FROM_KWH ? { value: Math.round(kwh / 1000), unit: "MWh" } : { value: kwh, unit: "kWh" };
}

/** From this power the text says «1 МВт», «2 МВт» (slug 1-mvt …). */
export const MW_FROM_KW = 1000;

export function powerUnit(kw: number): { value: number; unit: "kW" | "MW" } {
  return kw >= MW_FROM_KW ? { value: kw / 1000, unit: "MW" } : { value: kw, unit: "kW" };
}

/** From this panel area the text adds hectares in brackets («≈ 13 686 м² (≈ 1,4 га)»). */
export const HECTARES_FROM_M2 = 10_000;

/** m² → hectares, one decimal (9 123 → 0.9, 13 686 → 1.4). */
export function hectares(m2: number): number {
  return Math.round(m2 / 1000) / 10;
}

/**
 * From this power «Відключення» asks for the critical load, kW (quick chips: a
 * share of the plant's power), instead of household appliances.
 */
export const CRITICAL_LOAD_FROM_KW = 50;

/** Quick chips of the critical load: 10 / 25 / 50 % of the plant's power; 25 % by default. */
export const criticalShares = [0.1, 0.25, 0.5] as const;
export const DEFAULT_CRITICAL_SHARE = 0.25;

/** From this power the storage is an industrial BESS (LITHIUMVALLEY blocks), not ≈ 16 kWh batteries. */
export const BESS_FROM_KW = 150;

/**
 * Default BESS blocks: ⌈kW × 1.6 kWh ÷ block⌉, at most the system's blocks
 * (150, 200 → 2; 300 → 3; 400, 500 → 4; 600+ → 5). TODO(content): confirm the
 * rule with the engineers.
 */
export function bessBlocksFor(kw: number, blockKwh: number, maxBlocks: number, kwhPerKw = 1.6): number {
  return Math.min(maxBlocks, Math.max(1, Math.ceil((kw * kwhPerKw) / blockKwh)));
}

/** Capacity of n blocks, kWh: n × block, the full system is its stated maximum (5 × 208 → 1 044). */
export function bessCapacityKwh(blocks: number, blockKwh: number, maxBlocks: number, maxKwh: number): number {
  return blocks >= maxBlocks ? maxKwh : blocks * blockKwh;
}
