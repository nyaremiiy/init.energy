import type { Metadata } from "next";

import { FaqSection } from "@/components/sections/home/faq-section";
import { RegionLinks } from "@/components/sections/region-links";
import { PowerPills } from "@/components/sections/ses-power/power-others";
import { LeadSection } from "@/components/sections/LeadSection";
import { NicheBackup } from "@/components/sections/niche/niche-backup";
import { NicheBuild } from "@/components/sections/niche/niche-build";
import { NicheConsumers } from "@/components/sections/niche/niche-consumers";
import { NicheFacts } from "@/components/sections/niche/niche-facts";
import { NichePlantTypes } from "@/components/sections/niche/niche-plant-types";
import { NicheRoofs } from "@/components/sections/niche/niche-roofs";
import { NicheScenarios } from "@/components/sections/niche/niche-scenarios";
import { NicheSeason } from "@/components/sections/niche/niche-season";
import { NicheSizing } from "@/components/sections/niche/niche-sizing";
import { PageHero } from "@/components/sections/PageHero";
import { ProjectsShowcase } from "@/components/sections/projects-showcase";
import { JsonLd } from "@/components/seo/JsonLd";
import { anchors, routes } from "@/content/routes";
import { solutionPath, type SolutionPage } from "@/content/solutions";
import { localizePath, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/server";
import { fillFigures, fillSesFigures } from "@/lib/ses-figures";
import { absoluteUrl, buildMetadata } from "@/lib/seo/metadata";
import { serviceSchema } from "@/lib/seo/schema";

export function nicheMetadata(page: SolutionPage, locale: Locale): Metadata {
  const meta = fillFigures(page.meta, locale);
  return buildMetadata({
    title: meta.title[locale],
    description: meta.description[locale],
    path: solutionPath(page),
    locale,
  });
}

/**
 * Niche solar page (/rishennya/{slug}/), e.g. hotels or country houses: the shared hero,
 * the page's sections (optional blocks only when the record has them), then the shared
 * projects, FAQ and lead form. Size-dependent numbers come from /cec/{N}-kvt/ (`fillFigures`).
 */
export function NichePage({ page: record, locale }: { page: SolutionPage; locale: Locale }) {
  const page = fillFigures(record, locale);
  const t = getMessages().nichePage;
  const url = absoluteUrl(localizePath(solutionPath(page), locale));
  const calculator = localizePath(routes.calculators.sesPayback, locale);

  return (
    <>
      <JsonLd
        data={serviceSchema(locale, {
          name: page.meta.title[locale],
          description: page.meta.description[locale],
          url,
          serviceType: page.serviceType,
        })}
      />
      <main className="pb-section-sm lg:pb-section">
        <PageHero
          spaciousMobile
          eyebrow={page.hero.eyebrow[locale]}
          title={page.hero.title[locale]}
          lead={page.hero.lead[locale]}
          // The calculator reads only `type` to preselect the segment; the canonical URL has no parameters.
          primaryCta={{ label: page.hero.primaryCta[locale], href: `${calculator}?type=${page.calculatorType}` }}
          secondaryCta={{ label: page.hero.secondaryCta[locale], href: `#${anchors.contacts}` }}
          media={
            page.hero.image
              ? {
                  type: "picture",
                  image: { ...page.hero.image, fallback: page.hero.image.fallback ?? page.hero.image.desktop, type: "image/avif" },
                  alt: page.hero.image.alt[locale],
                }
              : { type: "placeholder", label: page.hero.mediaLabel[locale] }
          }
          breadcrumbs={[
            { label: t.crumbs.home, href: localizePath(routes.home, locale) },
            { label: t.crumbs.ses, href: localizePath(routes.services.turnkeySes, locale) },
            // TODO(content): add the parent crumb («Для бізнесу» / «Для дому») once those pages are built.
            { label: page.breadcrumb[locale] },
          ]}
        />
        <NicheFacts page={page} locale={locale} />
        {page.scenarios ? <NicheScenarios scenarios={page.scenarios} locale={locale} /> : null}
        <NicheConsumers page={page} locale={locale} />
        <NicheSizing page={page} locale={locale} />
        {page.season ? <NicheSeason season={page.season} locale={locale} /> : null}
        {page.plantTypes ? <NichePlantTypes plantTypes={page.plantTypes} locale={locale} /> : null}
        <NicheBackup page={page} locale={locale} />
        {page.roofs ? <NicheRoofs roofs={page.roofs} locale={locale} /> : null}
        <NicheBuild page={page} locale={locale} />
        {/* TODO(content): add a case for the niche; until then the segment's projects (hidden while all are drafts). */}
        <ProjectsShowcase segment={page.projectSegment} />
        <FaqSection
          page={page.faqPage}
          title={page.faq.title[locale]}
          lead={page.faq.lead[locale]}
          filter={false}
          fill={(text) => fillSesFigures(text, locale)}
          links={{
            title: t.faqLinksTitle,
            items: page.faq.links.map((link) => ({ label: link.label[locale], href: localizePath(link.href, locale) })),
          }}
        />
        <LeadSection
          title={page.lead.title?.[locale]}
          lead={page.lead.text?.[locale]}
          defaultObjectType={page.lead.objectType}
          objectTypes={page.lead.objectTypes}
          commentPlaceholder={page.lead.comment[locale]}
        />
        <PowerPills id="niche-power-title" title={page.power.title[locale]} kws={page.power.kws} locale={locale} />
        <RegionLinks variant="all" />
      </main>
    </>
  );
}
