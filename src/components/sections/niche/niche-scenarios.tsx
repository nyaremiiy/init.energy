import { Check } from "lucide-react";
import Image from "next/image";

import { Container } from "@/components/layout/container";
import { CardLabel } from "@/components/ui/card-label";
import { Heading } from "@/components/ui/heading";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeader } from "@/components/ui/section-header";
import { anchors } from "@/content/routes";
import type { SolutionPage } from "@/content/solutions";
import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/server";
import { formatNumber, pluralWord } from "@/lib/format";
import { sesValues } from "@/lib/ses-figures";
import { formatPower } from "@/lib/ses-power-copy";

const titleId = "niche-scenarios-title";

/**
 * «Яка у вас дача — така й станція»: one surface card per typical plant (photo 3:2, label,
 * H3, the size, three points, panels · m² · kWh a month from /cec/{N}-kvt/). On lg the
 * cards are subgrids of one row, so the size, points and figures line up across them.
 */
export function NicheScenarios({ scenarios, locale }: { scenarios: NonNullable<SolutionPage["scenarios"]>; locale: Locale }) {
  const messages = getMessages();
  const t = messages.nichePage;
  const n = (value: number) => formatNumber(value, locale);

  return (
    <section id={anchors.nicheScenarios} aria-labelledby={titleId} className="scroll-mt-28 pt-section-sm lg:pt-section">
      <Container className="flex flex-col gap-section-head-sm lg:gap-section-head">
        <Reveal>
          <SectionHeader eyebrow={t.eyebrows.scenarios} title={scenarios.title[locale]} titleId={titleId} lead={scenarios.lead[locale]} />
        </Reveal>
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {scenarios.items.map((item, index) => {
            const values = sesValues(item.kw);
            const [value, unit] = formatPower(item.kw, locale).split(/\s(?=\S+$)/);
            return (
              <li key={item.kw} className="lg:row-span-4 lg:grid lg:grid-rows-subgrid">
                <Reveal delay={index * 0.1} className="h-full lg:row-span-4 lg:grid lg:grid-rows-subgrid">
                  <article className="group grid h-full overflow-clip rounded-card bg-surface lg:row-span-4 lg:grid-rows-subgrid">
                    <div className="relative aspect-3/2 overflow-clip">
                      <Image
                        src={item.image.src}
                        alt={item.image.alt[locale]}
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                        className="object-cover transition-transform duration-700 ease-tech motion-safe:group-hover:scale-103"
                      />
                      {item.popular ? (
                        <span className="absolute top-4 left-4 rounded-full bg-white px-3 py-1 text-caption font-medium text-ink">{t.popular}</span>
                      ) : null}
                    </div>

                    <div className="flex flex-col items-start gap-4 px-card-sm pt-card-sm lg:px-card lg:pt-card">
                      <CardLabel>{item.label[locale]}</CardLabel>
                      <Heading as="h3" size="h3">
                        {item.title[locale]}
                      </Heading>
                    </div>

                    <div className="flex flex-col gap-4 px-card-sm pt-6 lg:px-card">
                      <p className="flex items-baseline gap-2 whitespace-nowrap">
                        <span className="font-heading text-number-sm font-light tracking-tight tabular-nums">{value}</span>
                        <span className="font-heading text-lead font-light">{unit}</span>
                      </p>
                      <ul className="flex flex-col gap-2">
                        {item.points.map((point) => (
                          <li key={point.en} className="flex gap-2 text-body text-ink">
                            <Check aria-hidden className="mt-1 size-4 shrink-0 text-ink" strokeWidth={2} />
                            {point[locale]}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {values ? (
                      <dl className="mx-card-sm mt-6 mb-card-sm grid grid-cols-3 gap-2 self-end border-t border-line pt-4 lg:mx-card lg:mb-card">
                        {[
                          { value: n(values.panels), label: pluralWord(values.panels, messages.units.panel, locale) },
                          { value: `≈ ${n(values.area)}`, label: t.scenario.area },
                          { value: `≈ ${n(values.month)}`, label: t.scenario.month },
                        ].map((figure) => (
                          <div key={figure.label} className="flex flex-col">
                            <dt className="order-2 text-caption text-muted">{figure.label}</dt>
                            <dd className="order-1 font-heading text-body font-medium text-ink tabular-nums whitespace-nowrap">{figure.value}</dd>
                          </div>
                        ))}
                      </dl>
                    ) : null}
                  </article>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
