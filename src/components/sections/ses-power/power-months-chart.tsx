import type { CSSProperties } from "react";

import { Heading } from "@/components/ui/heading";
import { InView } from "@/components/ui/in-view";
import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/server";
import { roundMonth } from "@/lib/calc/region-yield";
import { formatNumber } from "@/lib/format";

type PowerMonthsChartProps = {
  /** Exact kWh of each month, January first (powerFacts.months). */
  months: number[];
  /** Indexes of the months shown in accent (powerFacts.peaks). */
  peaks: number[];
  title: string;
  unit: string;
  /** Caption of the sr-only table with the same numbers. */
  caption: string;
  locale: Locale;
};

/**
 * Monthly output of a plant: 12 bars that grow on scroll, the largest months in
 * accent, values above the bars (from 640 px), month names under them and an
 * sr-only table with the same numbers. Used on /cec/{N}-kvt/ and the niche pages.
 */
export function PowerMonthsChart({ months, peaks, title, unit, caption, locale }: PowerMonthsChartProps) {
  const t = getMessages();
  const names = t.regionPage;
  const table = t.sesPower.yield;
  const max = Math.max(...months);
  const accent = new Set(peaks);
  const n = (value: number) => formatNumber(value, locale);

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <Heading as="h3" size="h3" weight="semibold" className="text-ink">
          {title}
        </Heading>
        <span className="text-small text-muted">{unit}</span>
      </div>

      <InView aria-hidden className="flex h-64 items-end gap-1 border-b border-line sm:gap-2 lg:h-72">
        {months.map((value, index) => (
          <div key={names.monthsShort[index]} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
            <span className="hidden text-caption text-muted tabular-nums sm:block">{n(roundMonth(value))}</span>
            <span
              className={`grow-y w-full rounded-t-tile ${accent.has(index) ? "bg-accent" : "bg-scale-2"}`}
              style={{ height: `${(value / max) * 85}%`, "--i": index } as CSSProperties}
            />
          </div>
        ))}
      </InView>
      <div aria-hidden className="-mt-4 flex gap-1 sm:gap-2">
        {names.monthsShort.map((name) => (
          <span key={name} className="min-w-0 flex-1 text-center text-caption text-muted">
            {/* One letter on phones: twelve short names do not fit at 360 px. */}
            <span className="sm:hidden">{name.charAt(0)}</span>
            <span className="hidden sm:inline">{name}</span>
          </span>
        ))}
      </div>

      <table className="sr-only">
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">{table.tableMonth}</th>
            <th scope="col">{table.tableKwh}</th>
          </tr>
        </thead>
        <tbody>
          {months.map((value, index) => (
            <tr key={names.monthsLong[index]}>
              <th scope="row">{names.monthsLong[index]}</th>
              <td>{n(roundMonth(value))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
