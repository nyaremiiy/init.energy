"use client";

import { useState } from "react";

import { useSesPayback } from "@/components/calculator/ses-payback-state";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeader } from "@/components/ui/section-header";
import { SectionWatermark } from "@/components/ui/section-watermark";
import { insolationRegions } from "@/content/insolation";
import { anchors } from "@/content/routes";
import { useLocale, useMessages } from "@/i18n/client";
import { formatNumber } from "@/lib/format";
import { format } from "@/lib/messages";

const titleId = "ses-yield-title";

const roundTo = (value: number, step: number) => Math.round(value / step) * step;

/**
 * «How much energy the plant gives by month»: bar chart of the current
 * calculation (live, from the shared calculator state), the best and the
 * worst month, and a screen-reader table with the same numbers.
 */
export function SesPaybackYield() {
  const locale = useLocale();
  const t = useMessages().sesPayback;
  const { state, result } = useSesPayback();
  const region = insolationRegions.find((item) => item.id === state.regionId) ?? insolationRegions[0];
  const months = result.generationByMonth;
  const max = Math.max(...months, result.monthlyKwh, 1);
  // The four sunniest months are dark; the rest are light accent bars.
  const peak = new Set([...months.keys()].sort((a, b) => months[b] - months[a]).slice(0, 4));
  const height = (value: number) => `${Math.max(2, (value / max) * 85)}%`;
  // The month shown in the detail line: hover / focus / tap; by default the sunniest one.
  const [picked, setPicked] = useState<number | null>(null);
  const active = picked ?? result.surplus.monthIndex;
  const activeGen = roundTo(months[active], 10);
  const diff = roundTo(months[active] - result.monthlyKwh, 10);

  return (
    <section
      id={anchors.sesYield}
      aria-labelledby={titleId}
      className="relative scroll-mt-28 overflow-hidden pt-section-sm lg:pt-section"
    >
      <SectionWatermark text="SOLAR" />
      <Container className="relative flex flex-col gap-section-head-sm lg:gap-section-head">
        <Reveal>
          <SectionHeader
            eyebrow={t.chartEyebrow}
            title={t.chartTitle}
            titleId={titleId}
            lead={format(t.chartLead, { kw: formatNumber(result.kw, locale), region: region.name[locale] })}
          />
        </Reveal>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Reveal className="lg:col-span-8">
            <figure className="flex h-full flex-col gap-6 rounded-card bg-surface p-card-sm lg:p-card">
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-small text-muted">
                <span>{t.chartLegend}</span>
                <span className="font-medium text-ink">
                  {format(t.chartTotal, { value: formatNumber(roundTo(result.generationYear, 10), locale) })}
                </span>
              </div>
              <p className="min-h-12 text-body text-ink sm:min-h-0" aria-live="polite">
                {format(t.chartMonth, {
                  month: t.monthNamesFull[active],
                  gen: formatNumber(activeGen, locale),
                  use: formatNumber(result.monthlyKwh, locale),
                })}
                {" · "}
                <span className="font-medium">
                  {diff >= 0
                    ? format(t.chartSurplus, { value: formatNumber(diff, locale) })
                    : format(t.chartDeficit, { value: formatNumber(-diff, locale) })}
                </span>
              </p>
              <div className="relative flex h-64 items-end gap-1 border-b border-line sm:gap-2">
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 z-10 border-t border-dashed border-faint"
                  style={{ bottom: height(result.monthlyKwh) }}
                >
                  <span className="absolute right-0 -translate-y-full bg-surface pb-1 pl-2 text-caption text-muted">
                    {t.consumptionLine}
                  </span>
                </div>
                {months.map((value, index) => (
                  <button
                    key={t.monthNames[index]}
                    type="button"
                    aria-pressed={index === active}
                    aria-label={format(t.chartBarLabel, { month: t.monthNamesFull[index], gen: formatNumber(roundTo(value, 10), locale) })}
                    onMouseEnter={() => setPicked(index)}
                    onFocus={() => setPicked(index)}
                    onClick={() => setPicked(index)}
                    className="group/bar flex h-full min-w-0 flex-1 cursor-pointer flex-col items-center justify-end gap-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    <span
                      className={`hidden text-caption tabular-nums transition-colors duration-150 sm:block ${index === active ? "font-medium text-ink" : "text-muted"}`}
                    >
                      {formatNumber(roundTo(value, 10), locale)}
                    </span>
                    <span
                      className={`w-full rounded-t-lg transition-colors duration-150 ${
                        index === active ? "bg-ink" : peak.has(index) ? "bg-accent-strong group-hover/bar:bg-navy" : "bg-accent/35 group-hover/bar:bg-accent"
                      }`}
                      style={{ height: height(value) }}
                    />
                  </button>
                ))}
              </div>
              <div aria-hidden className="-mt-4 flex gap-1 sm:gap-2">
                {t.monthNames.map((name) => (
                  <span key={name} className="min-w-0 flex-1 text-center text-caption text-muted">
                    {name}
                  </span>
                ))}
              </div>
              <table className="sr-only">
                <caption>{t.ariaChart}</caption>
                <thead>
                  <tr>
                    <th scope="col">{t.monthLabel}</th>
                    <th scope="col">{t.generation}</th>
                    <th scope="col">{t.consumption}</th>
                  </tr>
                </thead>
                <tbody>
                  {months.map((value, index) => (
                    <tr key={t.monthNamesFull[index]}>
                      <th scope="row">{t.monthNamesFull[index]}</th>
                      <td>{formatNumber(roundTo(value, 10), locale)} {t.kwh}</td>
                      <td>{formatNumber(result.monthlyKwh, locale)} {t.kwh}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <figcaption className="mt-auto flex flex-col gap-1 text-small text-muted">
                <span>{t.chartHint}</span>
                <span>{t.chartCaption}</span>
              </figcaption>
            </figure>
          </Reveal>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
            <Reveal delay={0.08} className="h-full">
              <article className="flex h-full flex-col gap-4 rounded-card bg-sky p-card-sm text-ink lg:p-card">
                <p className="text-small text-muted">
                  {format(t.surplusText, { month: t.monthNamesFull[result.surplus.monthIndex] })}
                </p>
                <p className="flex items-baseline gap-2">
                  <span className="font-heading text-number-sm font-light tabular-nums">
                    +{formatNumber(roundTo(result.surplus.kwh, 10), locale)}
                  </span>
                  <span className="text-small text-muted">{t.perMonth}</span>
                </p>
                <p className="mt-auto text-small text-muted">{t.surplusHint}</p>
              </article>
            </Reveal>
            <Reveal delay={0.16} className="h-full">
              <article className="flex h-full flex-col gap-4 rounded-card bg-navy p-card-sm text-white lg:p-card">
                <p className="text-small text-muted-dark">
                  {format(t.deficitText, { month: t.monthNamesFull[result.deficit.monthIndex] })}
                </p>
                <p className="flex items-baseline gap-2">
                  <span className="font-heading text-number-sm font-light tabular-nums">
                    −{formatNumber(roundTo(result.deficit.kwh, 10), locale)}
                  </span>
                  <span className="text-small text-muted-dark">{t.perMonth}</span>
                </p>
                <p className="mt-auto text-small text-muted-dark">{t.deficitHint}</p>
              </article>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  );
}
