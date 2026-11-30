"use client";

import { useState } from "react";

import { ResultSummary } from "@/components/calculator/result-summary";
import { NumberInput } from "@/components/ui/form/controls";
import { Field } from "@/components/ui/form/field";
import { useLocale } from "@/i18n/client";
import { roundHours, runtimeHours } from "@/lib/calc/backup-runtime";
import { formatNumber } from "@/lib/format";
import { format } from "@/lib/messages";

export type CriticalLoadProps = {
  /** Default critical load, kW. */
  defaultKw: number;
  /** 1–3 batteries of ≈ 16 kWh: rounded capacity (shown) and Wh (the hours). */
  batteries: { count: number; kwh: number; capacityWh: number }[];
  /** One battery, rounded kWh («2 × ≈ 16 кВт·год»). */
  unitKwh: number;
  usableShare: number;
  labels: {
    pickLead: string;
    load: string;
    loadHint: string;
    unit: string;
    battery: string;
    count: string;
    hours: string;
    none: string;
    summary: string;
    summaryPart: string;
  };
};

/**
 * Business pages, «Відключення»: instead of household appliances one field —
 * the critical load, kW — and the hours of 1, 2 and 3 batteries of ≈ 16 kWh
 * (the same runtimeHours and usable share as the backup hub).
 */
export function PowerCriticalLoad({ defaultKw, batteries, unitKwh, usableShare, labels }: CriticalLoadProps) {
  const locale = useLocale();
  const n = (value: number) => formatNumber(value, locale);
  const [loadKw, setLoadKw] = useState(defaultKw);
  const hours = batteries.map((item) => (loadKw > 0 ? roundHours(runtimeHours(item.capacityWh, loadKw * 1000, usableShare)) : null));

  return (
    <div className="flex flex-col gap-6 rounded-card border border-line-dark bg-fill-dark p-card-sm lg:p-card">
      <p className="text-body text-muted-dark">{labels.pickLead}</p>

      <Field label={labels.load} hint={labels.loadHint} tone="dark">
        <NumberInput
          name="criticalLoadKw"
          min={0}
          step={0.5}
          unit={labels.unit}
          value={loadKw || ""}
          placeholder={n(defaultKw)}
          onChange={(event) => setLoadKw(Math.max(0, Number(event.target.value) || 0))}
        />
      </Field>

      <dl className="grid grid-cols-1 gap-2 border-t border-line-dark pt-6 sm:grid-cols-3">
        {batteries.map((item, index) => (
          <div key={item.count} className="flex flex-col gap-1">
            <dt className="flex flex-col text-small text-muted-dark">
              <span className="text-white">{format(labels.battery, { kwh: n(item.kwh) })}</span>
              {format(labels.count, { count: n(item.count), unit: n(unitKwh) })}
            </dt>
            <dd className="font-heading text-stat-sm font-medium text-white tabular-nums sm:text-stat">
              {hours[index] === null ? (
                <span className="text-small font-normal text-muted-dark">{labels.none}</span>
              ) : (
                format(labels.hours, { hours: n(hours[index] ?? 0) })
              )}
            </dd>
          </div>
        ))}
      </dl>

      <ResultSummary
        text={
          loadKw > 0
            ? format(labels.summary, {
                load: n(loadKw),
                parts: batteries.map((item, index) => format(labels.summaryPart, { kwh: n(item.kwh), hours: n(hours[index] ?? 0) })).join(", "),
              })
            : labels.none
        }
      />
    </div>
  );
}
