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

/** Monthly consumption the plant covers over a year: [low, high] in steps of 50 (5 900 kWh → 450–500). */
export function fittingConsumption(yearKwh: number, step = 50): { low: number; high: number } {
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
