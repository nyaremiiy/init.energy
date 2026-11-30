import { appliances } from "@/content/appliances";
import { backupLoadSets, loadSetById, loadSetPowerW } from "@/content/backup";
import { insolationRegions, monthlyShare, type InsolationRegion } from "@/content/insolation";
import { outageDefaults, referenceBatteries, sesPowerPages, type OutageChoice, type SesPowerPage } from "@/content/ses-power";
import { capacityKwh, capacityWh, usableShare } from "@/content/storage";
import { householdTariff } from "@/content/tariffs";
import { deviationPercent, peakMonths, roundMonth, roundYear, spreadPercent, stationMonths, stationYear } from "@/lib/calc/region-yield";
import { roundHours, runtimeHours } from "@/lib/calc/backup-runtime";
import {
  BATTERY_INCLUDED_FROM_KW,
  batteryChoices,
  dailyKwh,
  includedBatteryKwhFor,
  fittingConsumption,
  maxSavings,
  neighbours,
  panelAreaM2,
  panelsForKw,
  panelsKwRange,
  PANEL_AREA_M2,
  PANEL_W,
  roundDaily,
  seasonRatio,
} from "@/lib/calc/ses-power";
import { nationalYield } from "@/lib/region-stats";

export type PowerRegionRow = {
  region: InsolationRegion;
  /** kWh a year, rounded to 100. */
  year: number;
  /** Exact, for the bar width. */
  exactYear: number;
  deviation: number;
};

export type PowerBattery = {
  /** Nominal capacity, kWh (5.12, 16.07) — the hours are worked out from it. */
  capacityKwh: number;
  /** Shown in text: «≈ 5 / 16 кВт·год». */
  roundedKwh: number;
  capacityWh: number;
};

/** The basic figures of a plant: its own and those of the neighbouring pages (the comparison table). */
export type PlantBasics = {
  kw: number;
  slug?: string;
  panels: number;
  area: number;
  /** kWh a year (to 100) and a month (to 10), national average. */
  year: number;
  month: number;
  fits: { low: number; high: number };
};

/** Air conditioner of the 7 kW FAQ: its power (content/appliances.ts) and hours of a summer day. */
const AC_HOURS = 8;

/**
 * Every figure of a power page, computed from the data: content/insolation.ts
 * (yield, monthly profile), tariffs.ts, backup.ts and storage.ts. The menu,
 * the meta description, the FAQ and the sections read this one object.
 */
export type PowerFacts = {
  kw: number;
  panels: number;
  panelW: typeof PANEL_W;
  kwRange: { min: number; max: number };
  area: number;
  panelArea: number;
  /** National average plant, kWh a year (rounded to 100) and a month (to 10). */
  year: number;
  month: number;
  /** Exact monthly values for the chart (national average). */
  months: number[];
  peaks: number[];
  best: number;
  /** Month with the least output: index and value rounded to 10. */
  lowest: { index: number; kwh: number };
  december: number;
  savings: number;
  tariff: typeof householdTariff;
  fits: { low: number; high: number };
  /** 26 regions, sunniest first. */
  regions: PowerRegionRow[];
  sunniest: PowerRegionRow;
  leastSunny: PowerRegionRow;
  spread: number;
  batteries: { small: PowerBattery; big: PowerBattery };
  /** The «whole house» load set (boiler, fridge, lights, router, pump), W. */
  houseLoad: number;
  houseHours: { small: number; big: number };
  /** Output a day in July and December, kWh (one decimal below 100). */
  julyDay: number;
  decDay: number;
  /** A July day of output ÷ the house load: hours the house could run on it. */
  houseHoursJuly: number;
  /** June ÷ December, whole. */
  ratio: number;
  /** The previous and the next existing power page (content/ses-power.ts). */
  neighbours: { prev?: PlantBasics; next?: PlantBasics };
  /** Business pages: a critical load on 1–3 batteries of ≈ 16 kWh. */
  /**
   * «Відключення» — one logic for every power page (owner, 2026-11-30): what must work
   * (a quick set or custom appliances + other equipment) and a battery; up to 10 kW it
   * is optional, above 10 kW it is part of the kit. Defaults of the page.
   */
  outage: PowerOutage;
  ac: { powerW: number; hours: number; dayKwh: number };
};

/** One battery choice: rounded «≈ N кВт·год» (0 — no battery) and its capacity, Wh. */
export type OutageBattery = { kwh: number; capacityWh: number };

export type PowerOutage = {
  /** Above 10 kW the battery is part of the kit (no «без батареї»). */
  included: boolean;
  options: OutageBattery[];
  defaultIndex: number;
  battery: OutageBattery;
  initial: OutageChoice;
  custom: OutageChoice;
  /** Default load, W, and the hours the default battery runs it (null without a battery). */
  loadW: number;
  hours: number | null;
  /** A July day of output ÷ the default load, hours. */
  julyHours: number;
};

/** Load of a choice, W: the quick set (backup.ts) or the appliances, plus other equipment. */
export function choiceLoadW(choice: OutageChoice): number {
  const ids = choice.set ? loadSetById(choice.set).appliances : choice.appliances;
  const appliancesW = appliances.filter((item) => ids.includes(item.id)).reduce((sum, item) => sum + item.powerW, 0);
  return appliancesW + choice.otherKw * 1000;
}

function outageFacts(page: Pick<SesPowerPage, "kw" | "segment" | "defaultBatteryKwh" | "includedBatteryKwh">, julyDay: number): PowerOutage {
  const small = capacityWh(referenceBatteries[0]);
  const big = capacityWh(referenceBatteries[1]);
  const included = page.kw > BATTERY_INCLUDED_FROM_KW;
  const includedKwh = page.includedBatteryKwh ?? includedBatteryKwhFor(page.kw);
  const includedBig = Math.max(1, Math.round((includedKwh * 1000) / big));
  const options = batteryChoices(page.kw, includedBig).map((choice) => {
    const wh = choice.small * small + choice.big * big;
    return { kwh: Math.round(wh / 1000), capacityWh: wh };
  });
  const wanted = included ? Math.round((includedBig * big) / 1000) : (page.defaultBatteryKwh ?? 5);
  const defaultIndex = Math.max(0, options.findIndex((item) => item.kwh === wanted));
  const battery = options[defaultIndex];
  const { initial, custom } = outageDefaults[page.segment ?? "home"];
  const loadW = choiceLoadW(initial);
  return {
    included,
    options,
    defaultIndex,
    battery,
    initial,
    custom,
    loadW,
    hours: battery.capacityWh > 0 && loadW > 0 ? roundHours(runtimeHours(battery.capacityWh, loadW, usableShare)) : null,
    julyHours: loadW > 0 ? roundHours(julyDay / (loadW / 1000)) : 0,
  };
}

/** Panels, area, year, month and «fits» of a plant at the national average. */
export function plantBasics(kw: number, slug?: string): PlantBasics {
  const panels = panelsForKw(kw);
  const exactYear = stationYear(nationalYield, kw);
  return { kw, slug, panels, area: panelAreaM2(panels), year: roundYear(exactYear), month: roundMonth(exactYear / 12), fits: fittingConsumption(exactYear) };
}

function battery(id: (typeof referenceBatteries)[number]): PowerBattery {
  return { capacityKwh: capacityKwh(id), roundedKwh: Math.round(capacityKwh(id)), capacityWh: capacityWh(id) };
}

/** Hours a battery runs a load (W), rounded like the backup hub table. */
export function batteryHours(item: PowerBattery, loadW: number): number {
  return roundHours(runtimeHours(item.capacityWh, loadW, usableShare));
}

export function powerFacts(page: Pick<SesPowerPage, "kw" | "segment" | "defaultBatteryKwh" | "includedBatteryKwh">): PowerFacts {
  const { kw } = page;
  const panels = panelsForKw(kw);
  const exactYear = stationYear(nationalYield, kw);
  const months = stationMonths(nationalYield, monthlyShare, kw);
  const peaks = peakMonths(months);
  const lowestIndex = months.indexOf(Math.min(...months));
  const regions = insolationRegions
    .map((region) => {
      const regionYear = stationYear(region.yield, kw);
      return { region, year: roundYear(regionYear), exactYear: regionYear, deviation: deviationPercent(region.yield, nationalYield) };
    })
    .toSorted((a, b) => b.exactYear - a.exactYear || a.region.shortName.uk.localeCompare(b.region.shortName.uk, "uk"));
  const small = battery(referenceBatteries[0]);
  const big = battery(referenceBatteries[1]);
  const houseLoad = loadSetPowerW(loadSetById("house"));
  const julyDay = dailyKwh(months, 6);
  const near = neighbours(sesPowerPages, kw);
  const basics = (item?: SesPowerPage) => (item ? plantBasics(item.kw, item.slug) : undefined);
  const acPowerW = appliances.find((item) => item.id === "ac")?.powerW ?? 0;

  return {
    kw,
    panels,
    panelW: PANEL_W,
    kwRange: panelsKwRange(panels),
    area: panelAreaM2(panels),
    panelArea: PANEL_AREA_M2,
    year: roundYear(exactYear),
    month: roundMonth(exactYear / 12),
    months,
    peaks,
    best: roundMonth(Math.max(...months)),
    lowest: { index: lowestIndex, kwh: roundMonth(months[lowestIndex]) },
    december: roundMonth(months[11]),
    savings: maxSavings(exactYear, householdTariff.value),
    tariff: householdTariff,
    fits: fittingConsumption(exactYear),
    regions,
    sunniest: regions[0],
    leastSunny: regions[regions.length - 1],
    spread: spreadPercent(regions[0].exactYear, regions[regions.length - 1].exactYear),
    batteries: { small, big },
    houseLoad,
    houseHours: { small: batteryHours(small, houseLoad), big: batteryHours(big, houseLoad) },
    julyDay: roundDaily(julyDay),
    decDay: roundDaily(dailyKwh(months, 11)),
    houseHoursJuly: roundHours(julyDay / (houseLoad / 1000)),
    ratio: seasonRatio(months[5], months[11]),
    neighbours: { prev: basics(near.prev), next: basics(near.next) },
    outage: outageFacts(page, julyDay),
    ac: { powerW: acPowerW, hours: AC_HOURS, dayKwh: Math.round((acPowerW * AC_HOURS) / 100) / 10 },
  };
}

/** Load sets of the outage section («Мінімум / + холодильник / Весь будинок»). */
export const powerLoadSets = backupLoadSets;
