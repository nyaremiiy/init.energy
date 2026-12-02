import { SesPaybackCalculator } from "@/components/calculator/ses-payback-calculator";
import { SesPaybackProvider } from "@/components/calculator/ses-payback-state";
import { Container } from "@/components/layout/container";
import { ArrowLink } from "@/components/ui/arrow-link";
import { Panel } from "@/components/ui/panel";
import { PillLink } from "@/components/ui/pill-link";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeader } from "@/components/ui/section-header";
import type { InsolationRegion } from "@/content/insolation";
import { anchors, routes } from "@/content/routes";
import { regionPagePowerKws, sesPowerByKw, sesPowerPath } from "@/content/ses-power";
import { localizePath, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/server";
import { format } from "@/lib/messages";
import { formatPower } from "@/lib/ses-power-copy";

const titleId = "region-calculator-title";

/**
 * The payback calculator with the page's region preselected (it counts as
 * chosen for the lead, source «page»). Nothing is written to the URL. Under it —
 * one row of pills to the plant size pages («СЕС за потужністю»).
 */
export function RegionCalculator({ region, locale }: { region: InsolationRegion; locale: Locale }) {
  const messages = getMessages();
  const t = messages.regionPage.calculator;
  // «СЕС за потужністю»: the size pages closest to typical household bills, if they exist.
  const powers = regionPagePowerKws.map((kw) => sesPowerByKw(kw)).filter((page) => page !== undefined);

  return (
    <Panel
      as="section"
      variant="light"
      id={anchors.calculator}
      aria-labelledby={titleId}
      className="scroll-mt-24 bg-white pt-section-sm lg:pt-section"
    >
      <Container inPanel className="relative flex flex-col gap-section-head-sm py-panel-y-sm lg:gap-section-head lg:py-panel-y">
        <Reveal>
          <SectionHeader
            eyebrow={t.eyebrow}
            title={t.title}
            titleId={titleId}
            lead={format(t.lead, { name: region.name[locale] })}
            aside={<ArrowLink href={localizePath(routes.calculators.sesPayback, locale)}>{t.link}</ArrowLink>}
          />
        </Reveal>
        <Reveal delay={0.08} distance={16}>
          <SesPaybackProvider regionId={region.id}>
            <SesPaybackCalculator />
          </SesPaybackProvider>
        </Reveal>
        {powers.length > 0 ? (
          <nav aria-label={t.powerLinks} className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <p aria-hidden className="text-small font-medium text-ink">
              {t.powerLinks}
            </p>
            <div className="flex flex-wrap gap-2">
              {powers.map((page) => (
                <PillLink key={page.slug} href={localizePath(sesPowerPath(page), locale)} size="compact">
                  {format(messages.sesPower.others.item, { power: formatPower(page.kw, locale) })}
                </PillLink>
              ))}
            </div>
          </nav>
        ) : null}
      </Container>
    </Panel>
  );
}
