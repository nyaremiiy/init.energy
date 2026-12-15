import { Container } from "@/components/layout/container";
import { Heading } from "@/components/ui/heading";
import { Panel } from "@/components/ui/panel";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeader } from "@/components/ui/section-header";
import { anchors } from "@/content/routes";
import type { SesPowerSegment } from "@/content/ses-power";
import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/server";
import { formatNumber } from "@/lib/format";
import { format } from "@/lib/messages";
import { formatPower } from "@/lib/ses-power-copy";
import type { PowerFacts } from "@/lib/ses-power-facts";

import { PowerMonthsChart } from "./power-months-chart";

const titleId = "power-yield-title";

/**
 * «Скільки виробляє СЕС 5 кВт по місяцях»: a light panel with a white chart
 * card — 12 bars at the national average, the two largest months in accent,
 * values above the bars and an sr-only table with the same numbers. Under the
 * chart — «За день»: a July and a December day, and what a July day means in
 * hours of the house (business: of the page's default load in «Відключення»).
 */
export function PowerYield({ segment, facts, locale }: { segment: SesPowerSegment; facts: PowerFacts; locale: Locale }) {
  const messages = getMessages();
  const t = messages.sesPower.yield;
  const months = messages.regionPage;
  const n = (value: number) => formatNumber(value, locale);

  return (
    <Panel as="section" variant="light" id={anchors.powerYield} aria-labelledby={titleId} className="scroll-mt-28 pt-section-sm lg:pt-section">
      <Container inPanel className="flex flex-col gap-section-head-sm py-panel-y-sm lg:gap-section-head lg:py-panel-y">
        <Reveal>
          <SectionHeader
            eyebrow={t.eyebrow}
            title={format(t.title, { kw: n(facts.kw), power: formatPower(facts.kw, locale) })}
            titleId={titleId}
            lead={format(t.lead, {
              peak1: months.monthsLocative[facts.peaks[0]],
              peak2: months.monthsLocative[facts.peaks[1]].replace(/^(у|в|in)\s+/, ""),
              best: n(facts.best),
              lowest: months.monthsLocative[facts.lowest.index],
              low: n(facts.lowest.kwh),
            })}
          />
        </Reveal>

        <Reveal>
          <figure className="flex flex-col gap-6 rounded-card bg-white p-card-sm lg:p-card">
            <PowerMonthsChart
              months={facts.months}
              peaks={facts.peaks}
              title={t.chartTitle}
              unit={t.chartUnit}
              caption={format(t.tableCaption, { kw: n(facts.kw), power: formatPower(facts.kw, locale) })}
              locale={locale}
            />

            <div className="flex flex-col gap-4 border-t border-line pt-6">
              <Heading as="h3" size="h3" weight="semibold" className="text-ink">
                {t.day.title}
              </Heading>
              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  { id: "july", label: t.day.july, value: facts.julyDay, accent: true },
                  { id: "december", label: t.day.december, value: facts.decDay, accent: false },
                ].map((item) => (
                  <div key={item.id} className="flex flex-col gap-1 rounded-tile bg-surface p-4 sm:p-5">
                    <dt className="order-2 text-small text-muted">
                      {item.label}, {t.day.unit}
                    </dt>
                    <dd className="order-1 flex items-center gap-3 font-heading text-stat-sm font-medium text-ink tabular-nums sm:text-stat">
                      <span aria-hidden className={`size-3 shrink-0 rounded-full ${item.accent ? "bg-accent" : "bg-scale-2"}`} />≈ {n(item.value)}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="text-body text-muted">
                {segment === "business"
                  ? format(t.day.business, { hours: n(facts.outage.julyHours), load: n(Math.round(facts.outage.loadW / 10) / 100) })
                  : format(t.day.house, { hours: n(facts.houseHoursJuly), load: n(facts.houseLoad) })}
              </p>
            </div>

          </figure>
        </Reveal>
      </Container>
    </Panel>
  );
}
