import { CalendarDays, Gauge, LayoutGrid, Ruler, Sun, type LucideIcon } from "lucide-react";

import { Container } from "@/components/layout/container";
import { ArrowLink } from "@/components/ui/arrow-link";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeader } from "@/components/ui/section-header";
import { anchors } from "@/content/routes";
import { sesPowerPath } from "@/content/ses-power";
import { localizePath, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/server";
import { PANEL_W } from "@/lib/calc/ses-power";
import { formatNumber } from "@/lib/format";
import { hectares } from "@/lib/calc/ses-power";
import { format } from "@/lib/messages";
import { formatEnergy, formatPower, neighbourPower, powerAreaText } from "@/lib/ses-power-copy";
import type { PlantBasics, PowerFacts } from "@/lib/ses-power-facts";

const titleId = "power-compare-title";

type RowId = "panels" | "area" | "year" | "month" | "fits";

const rowIcons: Record<RowId, LucideIcon> = { panels: LayoutGrid, area: Ruler, year: Sun, month: CalendarDays, fits: Gauge };

/** Static classes per column count (Tailwind needs whole class names). */
const gridCols: Record<number, string> = { 2: "grid-cols-2 md:grid-cols-3", 3: "grid-cols-3 md:grid-cols-4" };
const rowSpan: Record<number, string> = { 2: "col-span-2 md:col-span-1", 3: "col-span-3 md:col-span-1" };

/**
 * «6 кВт, 5 чи 7: що обрати»: this plant next to the previous and the next
 * existing power page (content/ses-power.ts), national average. A numeric table,
 * so its own component in the ComparisonTable style: the current plant is the
 * highlighted column (dark header, white cells), the neighbours' names link to
 * their pages. No horizontal scroll: on phones each row is its label above the
 * cells; from md a regular table. Explicit ARIA roles keep table semantics on the grid.
 */
export function PowerCompare({ facts, locale }: { facts: PowerFacts; locale: Locale }) {
  const t = getMessages().sesPower.compare;
  const { prev, next } = facts.neighbours;
  if (!prev && !next) return null;

  const n = (value: number) => formatNumber(value, locale);
  const current: PlantBasics = { kw: facts.kw, panels: facts.panels, area: facts.area, year: facts.year, month: facts.month, fits: facts.fits };
  const columns = [prev, current, next].filter((item): item is PlantBasics => item !== undefined);
  const count = columns.length;
  const power = formatPower(facts.kw, locale);

  // «6 кВт, 5 чи 7», «900 кВт, 800 чи 1 МВт», «40 чи 30 кВт»: a bare number when the unit is the same.
  const other = (prev ?? next)!;
  const title =
    prev && next
      ? format(t.title.both, { power, prev: neighbourPower(facts.kw, prev.kw, locale), next: neighbourPower(facts.kw, next.kw, locale) })
      : format(t.title.one, { current: neighbourPower(other.kw, facts.kw, locale), other: formatPower(other.kw, locale) });
  const leadValues = {
    power,
    month: n(facts.month),
    prev: prev ? formatPower(prev.kw, locale) : "",
    next: next ? formatPower(next.kw, locale) : "",
    prevMonth: prev ? n(prev.month) : "",
    nextMonth: next ? n(next.month) : "",
  };
  const lead = format(prev && next ? t.lead.both : prev ? t.lead.prev : t.lead.next, leadValues);

  const value = (row: RowId, plant: PlantBasics): string => {
    switch (row) {
      case "panels":
        return format(t.values.panels, { panels: n(plant.panels), panelMin: n(PANEL_W.min), panelMax: n(PANEL_W.max) });
      case "area":
        return powerAreaText({ area: plant.area, ha: hectares(plant.area) }, locale);
      case "year":
        return format(t.values.year, { yearText: formatEnergy(plant.year, locale) });
      case "month":
        return format(t.values.month, { month: n(plant.month) });
      case "fits":
        return format(t.values.fits, { low: n(plant.fits.low), high: n(plant.fits.high) });
    }
  };
  const isCurrent = (plant: PlantBasics) => plant.kw === facts.kw;
  const pad = (index: number) => (index === 0 ? "pr-2 sm:pr-5 md:pl-5" : "px-2 sm:px-5");
  const rows = Object.keys(rowIcons) as RowId[];

  return (
    <section id={anchors.powerCompare} aria-labelledby={titleId} className="scroll-mt-28 pt-section-sm lg:pt-section">
      <Container className="flex flex-col gap-section-head-sm lg:gap-section-head">
        <Reveal>
          <SectionHeader eyebrow={t.eyebrow} title={title} titleId={titleId} lead={lead} />
        </Reveal>

        <Reveal>
          <div className="flex flex-col gap-6 rounded-card bg-surface p-card-sm lg:p-card">
            <div role="table" aria-label={format(t.caption, { power })} className="text-small">
              <div role="row" className={`grid items-end ${gridCols[count]}`}>
                {/* Phones: out of the grid (sr-only) but still a column header, so every cell maps to its column. */}
                <span role="columnheader" className="sr-only md:not-sr-only">
                  <span className="sr-only">{t.feature}</span>
                </span>
                {columns.map((plant, index) =>
                  isCurrent(plant) ? (
                    <span
                      key={plant.kw}
                      role="columnheader"
                      aria-current="page"
                      className={`flex min-w-0 flex-col gap-2 rounded-t-tile bg-ink-glow py-5 font-heading text-body font-semibold text-white sm:text-h3-sm ${pad(index)}`}
                    >
                      <span className="w-fit rounded-full border border-line-dark px-2.5 py-0.5 font-sans text-caption font-medium text-muted-dark">{t.current}</span>
                      {format(t.column, { power: formatPower(plant.kw, locale) })}
                    </span>
                  ) : (
                    <span key={plant.kw} role="columnheader" className={`flex min-w-0 flex-col justify-end py-5 ${pad(index)}`}>
                      <ArrowLink
                        href={localizePath(sesPowerPath({ slug: plant.slug ?? "" }), locale)}
                        aria-label={format(t.columnLink, { power: formatPower(plant.kw, locale) })}
                        wrap
                      >
                        {format(t.column, { power: formatPower(plant.kw, locale) })}
                      </ArrowLink>
                    </span>
                  ),
                )}
              </div>

              {rows.map((row, rowIndex) => {
                const RowIcon = rowIcons[row];
                const last = rowIndex === rows.length - 1;
                return (
                  <div key={row} role="row" className={`grid border-t border-line ${gridCols[count]}`}>
                    <span role="rowheader" className={`${rowSpan[count]} flex items-center gap-2 pt-4 font-medium text-ink md:py-5 md:pr-4`}>
                      <RowIcon aria-hidden size={16} strokeWidth={1.7} className="shrink-0 text-muted" />
                      {t.rows[row]}
                    </span>
                    {columns.map((plant, index) => (
                      <span
                        key={plant.kw}
                        role="cell"
                        className={`flex min-w-0 flex-col py-3 text-caption tabular-nums sm:text-small md:py-5 ${pad(index)} ${
                          isCurrent(plant) ? `bg-white font-medium text-ink ${last ? "rounded-b-tile" : ""}` : "text-ink"
                        }`}
                      >
                        <span className="leading-snug wrap-anywhere">{value(row, plant)}</span>
                      </span>
                    ))}
                  </div>
                );
              })}
            </div>
            <p className="text-caption text-muted">{t.note}</p>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
