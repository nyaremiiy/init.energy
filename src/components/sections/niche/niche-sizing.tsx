import { Container } from "@/components/layout/container";
import { ArrowLink } from "@/components/ui/arrow-link";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeader } from "@/components/ui/section-header";
import { SectionWatermark } from "@/components/ui/section-watermark";
import { anchors, routes } from "@/content/routes";
import type { SolutionPage } from "@/content/solutions";
import { localizePath, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/server";
import { sesPowerPages, sesPowerPath } from "@/content/ses-power";
import { formatNumber } from "@/lib/format";
import { format } from "@/lib/messages";
import { sesValues } from "@/lib/ses-figures";
import { formatPower } from "@/lib/ses-power-copy";

const titleId = "niche-sizing-title";

/**
 * «What size plant you need»: a table and the factors that change the output.
 * Hotels: typical properties (scrolls sideways inside its box on narrow screens,
 * as briefed). Plant sizes: the figures of /cec/{N}-kvt/, blocks on phones.
 */
export function NicheSizing({ page, locale }: { page: SolutionPage; locale: Locale }) {
  const t = getMessages().nichePage;

  return (
    <section
      id={anchors.nicheSizing}
      aria-labelledby={titleId}
      className="relative scroll-mt-28 overflow-hidden pt-section-sm lg:pt-section"
    >
      <SectionWatermark text="POWER" side="right" />
      <Container className="relative flex flex-col gap-section-head-sm lg:gap-section-head">
        <Reveal>
          <SectionHeader
            eyebrow={t.eyebrows.sizing}
            title={page.sizing.title[locale]}
            titleId={titleId}
            lead={page.sizing.lead[locale]}
            aside={<ArrowLink href={localizePath(routes.calculators.sesPayback, locale)}>{t.calcLink}</ArrowLink>}
          />
        </Reveal>
        <div className="flex flex-col gap-8">
          <Reveal>{page.sizing.kind === "power" ? <PowerTable rows={page.sizing.rows} locale={locale} /> : <RoomsTable page={page} locale={locale} />}</Reveal>
          <Reveal delay={0.08} className="flex flex-col gap-3">
            <h3 className="text-small font-medium text-muted">{page.sizing.factorsTitle?.[locale] ?? t.factorsTitle}</h3>
            <ul className="flex flex-wrap gap-2">
              {page.sizing.factors.map((factor) => (
                <li key={factor.en} className="inline-flex h-10 items-center rounded-full border border-line px-4 text-small font-medium text-ink sm:h-11 sm:px-5">
                  {factor[locale]}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

function RoomsTable({ page, locale }: { page: SolutionPage; locale: Locale }) {
  const t = getMessages().nichePage;
  if (page.sizing.kind !== "rooms") return null;
  const columns = [t.table.type, t.table.rooms, t.table.kwhDay, t.table.kw, t.table.panels, t.table.roof];

  return (
    <div className="relative overflow-x-auto" tabIndex={0} role="region" aria-labelledby={`${titleId}-caption`}>
      <table className="w-full min-w-200 border-collapse text-left text-small sm:text-body">
        <caption id={`${titleId}-caption`} className="sr-only">{t.table.caption}</caption>
        <thead>
          <tr className="border-b border-line">
            {columns.map((column) => (
              <th key={column} scope="col" className="py-3 pr-6 text-small font-medium text-muted">{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {page.sizing.rows.map((row) => (
            <tr key={row.type.en} className="border-b border-line">
              <th scope="row" className="py-4 pr-6 font-heading font-semibold text-ink">{row.type[locale]}</th>
              <td className="py-4 pr-6 text-ink tabular-nums">{row.rooms[locale]}</td>
              <td className="py-4 pr-6 text-ink tabular-nums">{row.kwhDay[locale]}</td>
              <td className="py-4 pr-6 font-medium text-ink tabular-nums">{row.kw[locale]}</td>
              <td className="py-4 pr-6 text-ink tabular-nums">{row.panels[locale]}</td>
              <td className="py-4 text-ink tabular-nums">{row.roof[locale]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Plant sizes: every figure comes from the size's page (/cec/{N}-kvt/), so the table and the page
 * never disagree. From lg a table; below, each row is a block «label — value» (labels aria-hidden,
 * explicit ARIA roles because changing `display` drops table semantics in Safari).
 */
function PowerTable({ rows, locale }: { rows: Array<{ type: { uk: string; en: string }; kw: number }>; locale: Locale }) {
  const t = getMessages().nichePage.powerTable;
  const n = (value: number) => formatNumber(value, locale);
  const cell = "flex items-baseline justify-between gap-4 py-1 lg:block lg:py-4 lg:pr-4";
  const label = "text-small text-muted lg:hidden";
  const columns = [t.consumption, t.kw, t.panels, t.area, t.season];

  return (
    <div role="table" aria-label={t.caption} className="border-b border-line text-body">
      <div role="rowgroup" className="sr-only lg:not-sr-only">
        <div role="row" className="lg:grid lg:grid-cols-12 lg:border-b lg:border-line">
          <span role="columnheader" className="py-3 pr-4 text-small font-medium text-muted lg:col-span-3 lg:block">{getMessages().nichePage.table.type}</span>
          {columns.map((column, index) => (
            <span key={column} role="columnheader" className={`py-3 pr-4 text-small font-medium text-muted lg:block ${index === 4 ? "lg:col-span-2" : index === 0 ? "lg:col-span-2" : "lg:col-span-1"}`}>
              {column}
            </span>
          ))}
          <span role="columnheader" className="py-3 text-small font-medium text-muted lg:col-span-2 lg:block">
            <span className="sr-only">{t.page}</span>
          </span>
        </div>
      </div>
      <div role="rowgroup">
        {rows.map((row) => {
          const values = sesValues(row.kw);
          const page = sesPowerPages.find((item) => item.kw === row.kw);
          if (!values || !page) return null;
          const power = formatPower(row.kw, locale);
          return (
            <div key={row.kw} role="row" className="grid grid-cols-1 gap-1 border-t border-line py-5 first:border-t-0 lg:grid-cols-12 lg:items-baseline lg:gap-0 lg:py-0">
              <span role="rowheader" className="pb-2 font-heading text-lead font-semibold text-ink lg:col-span-3 lg:py-4 lg:pr-4 lg:text-body">{row.type[locale]}</span>
              <span role="cell" className={`${cell} lg:col-span-2`}>
                <span aria-hidden className={label}>{t.consumption}</span>
                <span className="text-ink tabular-nums">{n(values.fitsLow)}–{n(values.fitsHigh)}</span>
              </span>
              <span role="cell" className={`${cell} lg:col-span-1`}>
                <span aria-hidden className={label}>{t.kw}</span>
                <span className="font-medium text-ink tabular-nums">{n(row.kw)}</span>
              </span>
              <span role="cell" className={`${cell} lg:col-span-1`}>
                <span aria-hidden className={label}>{t.panels}</span>
                <span className="text-ink tabular-nums">{n(values.panels)}</span>
              </span>
              <span role="cell" className={`${cell} lg:col-span-1`}>
                <span aria-hidden className={label}>{t.area}</span>
                <span className="text-ink tabular-nums">≈ {n(values.area)}</span>
              </span>
              <span role="cell" className={`${cell} lg:col-span-2`}>
                <span aria-hidden className={label}>{t.season}</span>
                <span className="text-ink tabular-nums whitespace-nowrap">≈ {n(values.june)} / {n(values.december)}</span>
              </span>
              <span role="cell" className="pt-2 lg:col-span-2 lg:py-4 lg:text-right">
                <ArrowLink href={localizePath(sesPowerPath(page), locale)}>{format(t.link, { power })}</ArrowLink>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
