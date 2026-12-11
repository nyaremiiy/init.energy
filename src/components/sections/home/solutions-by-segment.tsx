
import { Container } from "@/components/layout/container";
import { ArrowLink } from "@/components/ui/arrow-link";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeader } from "@/components/ui/section-header";
import { SectionWatermark } from "@/components/ui/section-watermark";
import { SolutionPhotoCard } from "@/components/ui/solution-photo-card";
import { anchors, routes } from "@/content/routes";
import { localizePath } from "@/i18n/config";
import { loadIcons, segmentIcons } from "@/content/segments";
import {
  getScaleTicks,
  getSolutionCapacity,
  getSolutionLinks,
  getSolutionScale,
  solutions,
} from "@/content/solutions";
import { getLocale, getMessages } from "@/i18n/server";
import { format } from "@/lib/messages";

const titleId = "solutions-by-segment-title";

export function SolutionsBySegment() {
  const messages = getMessages();
  const locale = getLocale();
  const t = messages.solutionsBySegment;
  const scaleTicks = getScaleTicks(locale);

  return (
    <section
      id={anchors.solutions}
      aria-labelledby={titleId}
      className="relative scroll-mt-24 overflow-hidden bg-white pt-section-sm lg:pt-section"
    >
      <SectionWatermark text="SOLAR" />
      <Container className="relative flex flex-col gap-section-head-sm lg:gap-section-head">
        <Reveal>
          <SectionHeader
            eyebrow={t.eyebrow}
            title={t.title}
            titleId={titleId}
            lead={t.lead}
            aside={
              <ArrowLink href={localizePath(routes.calculators.sesPayback, locale)}>
                {t.calculatorLink}
              </ArrowLink>
            }
          />
        </Reveal>

        <ul className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {solutions.map((solution, cardIndex) => (
            <li key={solution.id} className="lg:row-span-5 lg:grid lg:grid-rows-subgrid">
              <Reveal delay={cardIndex * 0.12} className="lg:row-span-5 lg:grid lg:grid-rows-subgrid">
                <SolutionPhotoCard
                  segment={solution.segment[locale]}
                  segmentIcon={segmentIcons[solution.segmentIcon]}
                  image={{ src: solution.image.src, alt: solution.image.alt[locale] }}
                  capacity={getSolutionCapacity(solution, locale)}
                  capacityLabel={t.capacityLabels[solution.id]}
                  scale={getSolutionScale(solution)}
                  scaleTicks={scaleTicks}
                  title={solution.title[locale]}
                  description={solution.description[locale]}
                  loads={solution.loads.map((load) => ({
                    icon: loadIcons[load.icon],
                    label: load.label[locale],
                  }))}
                  recommendLabel={t.recommend}
                  links={getSolutionLinks(solution, locale)}
                  navLabel={format(t.cardNavLabel, {
                    segment: solution.segment[locale],
                  })}
                  ctaLabel={t.cardCtas[solution.id]}
                  ctaHref={localizePath(solution.ctaHref, locale)}
                />
              </Reveal>
            </li>
          ))}
        </ul>

      </Container>
    </section>
  );
}
