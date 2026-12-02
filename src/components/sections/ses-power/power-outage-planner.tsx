"use client";

import {
  AirVent,
  Clock,
  CookingPot,
  Droplets,
  Flame,
  Laptop,
  Lightbulb,
  Refrigerator,
  Router,
  Snowflake,
  Sun,
  Tv,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useState, type ReactNode } from "react";

import { ResultSummary } from "@/components/calculator/result-summary";
import { chipClasses } from "@/components/ui/chip-styles";
import { CheckTile } from "@/components/ui/form/check-tile";
import { NumberInput } from "@/components/ui/form/controls";
import { Field } from "@/components/ui/form/field";
import { RadioPills } from "@/components/ui/form/radio-pills";
import { insolationRegions, monthlyShare } from "@/content/insolation";
import type { OutageChoice } from "@/content/ses-power";
import { useLocale } from "@/i18n/client";
import { roundHours, runtimeHours } from "@/lib/calc/backup-runtime";
import { chargePercent, plantDayKwh, roundDaily } from "@/lib/calc/ses-power";
import { formatNumber } from "@/lib/format";
import { format } from "@/lib/messages";

import { usePowerRegion } from "./power-region";

const icons: Record<string, LucideIcon> = {
  router: Router,
  lights: Lightbulb,
  laptop: Laptop,
  fridge: Refrigerator,
  boiler: Flame,
  tv: Tv,
  pump: Droplets,
  ac: AirVent,
  stove: CookingPot,
};

/** Display order of the tiles (the owner's mockup): light loads first, the heavy ones last. */
const order = ["router", "lights", "laptop", "fridge", "boiler", "tv", "pump", "ac", "stove"];

type SetId = "basic" | "fridge" | "house";

export type OutagePlannerProps = {
  kw: number;
  /** «50 кВт» / «1 МВт» for the charge note. */
  powerText: string;
  /**
   * «appliances» — quick sets and appliance tiles (up to 40 kW); «critical» — the
   * critical load, kW, with chips of 10 / 25 / 50 % of the plant (from 50 kW).
   */
  mode: "appliances" | "critical";
  /** Critical load chips, kW, and their share of the plant, %. */
  criticalChips: { kw: number; percent: number }[];
  nationalYield: number;
  appliances: { id: string; name: string; powerW: number }[];
  sets: { id: SetId; label: string; appliances: string[] }[];
  initial: OutageChoice;
  custom: OutageChoice;
  /** Battery choices («≈ N кВт·год», 0 — none) and the preselected one. */
  batteries: { kwh: number; capacityWh: number }[];
  /** Preselected choice. Above 10 kW the list has no «без батареї» (part of the kit). */
  defaultBattery: number;
  usableShare: number;
  labels: {
    loadsTitle: string;
    setsLabel: string;
    custom: string;
    appliancesLabel: string;
    other: string;
    otherHint: string;
    batteryTitle: string;
    batteryNote: string;
    batteryOption: string;
    batteryNone: string;
    critical: { title: string; label: string; hint: string; chips: string; chip: string };
    results: {
      label: string;
      load: string;
      loadNote: string;
      loadNoteCritical: string;
      night: string;
      nightNote: string;
      nightNone: string;
      nightEmpty: string;
      july: string;
      december: string;
      full: string;
      partial: string;
      noBattery: string;
    };
    chargeNote: string;
    whereNational: string;
    summary: string;
    summaryNight: string;
    unitW: string;
    unitKw: string;
    unitKwh: string;
    unitH: string;
  };
};

/** A titled group of the planner (the battery group is a RadioPills fieldset with its own legend). */
function Step({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-body font-medium text-white">{title}</p>
      {children}
    </div>
  );
}

/** A result: the number large, its unit small (no wrapping in the narrow 4-column row). */
function ResultCard({ index, icon: Icon, label, value, unit, note }: { index: number; icon: LucideIcon; label: string; value: string; unit?: string; note: string }) {
  return (
    <div className="flex flex-col gap-2 rounded-tile border border-line-dark bg-fill-dark p-4">
      <dd aria-hidden className="order-0 flex items-center justify-between text-muted-dark">
        <span className="font-heading text-caption font-light tabular-nums">{String(index).padStart(2, "0")}</span>
        <span className="flex size-8 items-center justify-center rounded-full border border-line-dark">
          <Icon className="size-4" strokeWidth={1.7} />
        </span>
      </dd>
      <dt className="order-1 text-small text-muted-dark">{label}</dt>
      <dd className="order-2 flex flex-wrap items-baseline gap-x-1.5 font-heading text-stat-sm font-medium whitespace-nowrap text-white tabular-nums">
        {value}
        {unit ? <span className="font-sans text-small font-normal text-muted-dark">{unit}</span> : null}
      </dd>
      <dd className="order-3 text-caption text-muted-dark">{note}</dd>
    </div>
  );
}

/**
 * «Відключення» — one logic on every power page (owner, 2026-11-30):
 * 01 what must work (quick sets, appliance tiles and «other equipment», kW),
 * 02 the battery (optional up to 10 kW, part of the kit above), then the load,
 * the hours at night and whether a July / December day of this plant's sun
 * fills the battery. The region chosen in the calculator above replaces the
 * national average. Same runtimeHours and 90 % usable share as the backup hub.
 */
export function PowerOutagePlanner({
  kw,
  powerText,
  mode,
  criticalChips,
  nationalYield,
  appliances,
  sets,
  initial,
  custom,
  batteries,
  defaultBattery,
  usableShare,
  labels,
}: OutagePlannerProps) {
  const critical = mode === "critical";
  const locale = useLocale();
  const n = (value: number) => formatNumber(value, locale);
  const fromChoice = (choice: OutageChoice) => (choice.set ? (sets.find((set) => set.id === choice.set)?.appliances ?? []) : choice.appliances);
  const [selected, setSelected] = useState<string[]>(fromChoice(initial));
  const [otherKw, setOtherKw] = useState(initial.otherKw);
  const [batteryIndex, setBatteryIndex] = useState(defaultBattery);
  const { regionId } = usePowerRegion();

  const sorted = order.map((id) => appliances.find((item) => item.id === id)).filter((item) => item !== undefined);
  const appliancesW = critical ? 0 : appliances.filter((item) => selected.includes(item.id)).reduce((sum, item) => sum + item.powerW, 0);
  const loadW = appliancesW + otherKw * 1000;
  // The «other equipment» field: up to 100 kW for homes, up to the plant's power for the critical load.
  const otherMax = critical ? kw : 100;
  const sameSet = (ids: string[]) => otherKw === 0 && ids.length === selected.length && ids.every((id) => selected.includes(id));
  const activeSet = sets.find((set) => sameSet(set.appliances))?.id;
  const battery = batteries[batteryIndex] ?? batteries[0];
  const hours = battery.capacityWh > 0 && loadW > 0 ? roundHours(runtimeHours(battery.capacityWh, loadW, usableShare)) : null;

  const region = regionId ? insolationRegions.find((item) => item.id === regionId) : undefined;
  const yieldPerKw = region?.yield ?? nationalYield;
  const where = region ? region.locative[locale] : labels.whereNational;
  const days = [6, 11].map((month) => plantDayKwh(kw, yieldPerKw, monthlyShare, month));
  const charge = (day: number) => {
    if (battery.capacityWh === 0) return labels.results.noBattery;
    const percent = chargePercent(day, battery.capacityWh / 1000);
    return percent >= 100 ? labels.results.full : format(labels.results.partial, { percent: n(percent) });
  };
  const loadKw = n(Math.round(loadW / 10) / 100);

  return (
    <div className="flex flex-col gap-8 rounded-card border border-line-dark bg-fill-dark p-card-sm lg:p-card">
      {critical ? (
        <Step title={labels.critical.title}>
          <div role="group" aria-label={labels.critical.chips} className="flex flex-wrap gap-2">
            {criticalChips.map((chip) => (
              <button
                key={chip.percent}
                type="button"
                aria-pressed={otherKw === chip.kw}
                onClick={() => setOtherKw(chip.kw)}
                className={`cursor-pointer ${chipClasses({ selected: otherKw === chip.kw, tone: "dark" })}`}
              >
                {format(labels.critical.chip, { percent: n(chip.percent) })}
              </button>
            ))}
          </div>
          <Field label={labels.critical.label} hint={labels.critical.hint} tone="dark">
            <NumberInput
              name="criticalKw"
              min={0}
              max={otherMax}
              step={1}
              unit={labels.unitKw}
              value={otherKw}
              onChange={(event) => setOtherKw(Math.min(otherMax, Math.max(0, Number(event.target.value) || 0)))}
            />
          </Field>
        </Step>
      ) : (
      <Step title={labels.loadsTitle}>
        <div role="group" aria-label={labels.setsLabel} className="flex flex-wrap gap-2">
          {sets.map((set) => (
            <button
              key={set.id}
              type="button"
              aria-pressed={activeSet === set.id}
              onClick={() => {
                setSelected(set.appliances);
                setOtherKw(0);
              }}
              className={`cursor-pointer ${chipClasses({ selected: activeSet === set.id, tone: "dark" })}`}
            >
              {set.label}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={!activeSet}
            onClick={() => {
              if (activeSet) {
                setSelected(fromChoice(custom));
                setOtherKw(custom.otherKw);
              }
            }}
            className={`cursor-pointer ${chipClasses({ selected: !activeSet, tone: "dark" })}`}
          >
            {labels.custom}
          </button>
        </div>

        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="sr-only">{labels.appliancesLabel}</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {sorted.map((item) => (
              <CheckTile
                key={item.id}
                tone="dark"
                name="appliances"
                value={item.id}
                checked={selected.includes(item.id)}
                onChange={(checked) => setSelected((current) => (checked ? [...current, item.id] : current.filter((id) => id !== item.id)))}
                icon={icons[item.id] ?? Zap}
                label={item.name}
                meta={`${n(item.powerW)} ${labels.unitW}`}
              />
            ))}
          </div>
        </fieldset>

        <Field label={labels.other} hint={labels.otherHint} tone="dark">
          <NumberInput
            name="otherKw"
            min={0}
            max={otherMax}
            step={0.5}
            unit={labels.unitKw}
            value={otherKw}
            onChange={(event) => setOtherKw(Math.min(otherMax, Math.max(0, Number(event.target.value) || 0)))}
          />
        </Field>
      </Step>
      )}

      <div className="border-t border-line-dark pt-8">
        <RadioPills
          legend={labels.batteryTitle}
          name="battery"
          tone="dark"
          hint={labels.batteryNote}
          value={String(batteryIndex)}
          options={batteries.map((item, index) => ({
            value: String(index),
            label: item.kwh === 0 ? labels.batteryNone : format(labels.batteryOption, { kwh: n(item.kwh) }),
          }))}
          onChange={(value) => setBatteryIndex(Number(value))}
        />
      </div>

      <div className="flex flex-col gap-4 border-t border-line-dark pt-8">
        <dl aria-label={labels.results.label} className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
          <ResultCard index={1} icon={Zap} label={labels.results.load} value={loadKw} unit={labels.unitKw} note={critical ? labels.results.loadNoteCritical : labels.results.loadNote} />
          <ResultCard
            index={2}
            icon={Clock}
            label={labels.results.night}
            value={hours === null ? "—" : `≈ ${n(hours)}`}
            unit={hours === null ? undefined : labels.unitH}
            note={
              battery.capacityWh === 0
                ? labels.results.nightNone
                : loadW === 0
                  ? labels.results.nightEmpty
                  : format(labels.results.nightNote, { kwh: n(battery.kwh) })
            }
          />
          <ResultCard index={3} icon={Sun} label={labels.results.july} value={`≈ ${n(roundDaily(days[0]))}`} unit={labels.unitKwh} note={charge(days[0])} />
          <ResultCard index={4} icon={Snowflake} label={labels.results.december} value={`≈ ${n(roundDaily(days[1]))}`} unit={labels.unitKwh} note={charge(days[1])} />
        </dl>
        <p className="text-caption text-muted-dark">{format(labels.chargeNote, { power: powerText, where })}</p>
      </div>

      <ResultSummary
        text={format(labels.summary, {
          load: loadKw,
          night: hours === null ? "" : format(labels.summaryNight, { kwh: n(battery.kwh), hours: n(hours) }),
          july: n(roundDaily(days[0])),
          december: n(roundDaily(days[1])),
        }).replace(/\s+/g, " ")}
      />
    </div>
  );
}
