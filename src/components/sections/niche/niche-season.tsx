import { Snowflake, Sun, Upload, type LucideIcon } from "lucide-react";

import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeader } from "@/components/ui/section-header";
import { SectionWatermark } from "@/components/ui/section-watermark";
import { PowerMonthsChart } from "@/components/sections/ses-power/power-months-chart";
import { anchors } from "@/content/routes";
import { sesPowerPages } from "@/content/ses-power";
import type { SolutionPage } from "@/content/solutions";
import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/server";
import { format } from "@/lib/messages";
import { powerFacts } from "@/lib/ses-power-facts";
import { formatPower } from "@/lib/ses-power-copy";

const titleId = "niche-season-title";

/** Summer, winter, surplus: one icon per point, in order. */
const pointIcons: LucideIcon[] = [Sun, Snowflake, Upload];

/**
 * «Влітку з запасом, узимку менше»: the lead and three points on the left, the monthly output
 * of the page's plant on the right (the same chart and numbers as /cec/{N}-kvt/).
 */
export function NicheSeason({ season, locale }: { season: NonNullable<SolutionPage["season"]>; locale: Locale }) {
  const t = getMessages().nichePage;
  const page = sesPowerPages.find((item) => item.kw === season.kw);
  if (!page) return null;
  const facts = powerFacts(page);
  const power = formatPower(season.kw, locale);

  return (
    <section id={anchors.nicheSeason} aria-labelledby={titleId} className="relative scroll-mt-28 overflow-hidden pt-section-sm lg:pt-section">
      <SectionWatermark text="SEASON" side="right" />
      <Container className="relative flex flex-col gap-section-head-sm lg:gap-section-head">
        <Reveal>
          <SectionHeader eyebrow={t.eyebrows.season} title={season.title[locale]} titleId={titleId} />
        </Reveal>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          <Reveal className="flex flex-col gap-6 lg:col-span-5">
            <p className="text-body leading-relaxed text-ink sm:text-lead">{season.lead[locale]}</p>
            <ul className="border-b border-line">
              {season.points.map((point, index) => {
                const Icon = pointIcons[index % pointIcons.length];
                return (
                  <li key={point.title.en} className="flex gap-4 border-t border-line py-5">
                    <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface">
                      <Icon className="size-4.5" strokeWidth={1.7} />
                    </span>
                    <div className="flex flex-col gap-1">
                      <h3 className="font-heading text-body font-semibold text-ink">{point.title[locale]}</h3>
                      <p className="text-body text-muted">{point.text[locale]}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-7">
            <figure className="flex flex-col gap-6 rounded-card bg-surface p-card-sm lg:p-card">
              <PowerMonthsChart
                months={facts.months}
                peaks={facts.peaks}
                title={format(t.season.chartTitle, { power })}
                unit={t.season.chartUnit}
                caption={format(t.season.caption, { power })}
                locale={locale}
              />
            </figure>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
