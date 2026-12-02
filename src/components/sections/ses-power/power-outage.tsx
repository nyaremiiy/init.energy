import { ArrowUpRight, BatteryCharging } from "lucide-react";

import { Container } from "@/components/layout/container";
import { ArrowLink } from "@/components/ui/arrow-link";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { Panel } from "@/components/ui/panel";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeader } from "@/components/ui/section-header";
import { appliances } from "@/content/appliances";
import { anchors, routes } from "@/content/routes";
import { products } from "@/content/products";
import type { SesPowerSegment } from "@/content/ses-power";
import { usableShare } from "@/content/storage";
import { localizePath, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/server";
import { formatNumber } from "@/lib/format";
import { format } from "@/lib/messages";
import { nationalYield } from "@/lib/region-stats";
import { formatPower } from "@/lib/ses-power-copy";
import { criticalShares } from "@/lib/calc/ses-power";
import { powerLoadSets, type PowerFacts } from "@/lib/ses-power-facts";

import { PowerOutagePlanner } from "./power-outage-planner";

const titleId = "power-outage-title";

/**
 * «СЕС N кВт під час відключень» — one logic for home and business (owner,
 * 2026-11-30): why long outages need a battery (neutral wording, SVIT only next
 * to other brands) and the planner — what must work, the battery (optional up to
 * 10 kW, part of the kit above), hours at night and a day of sun in July / December.
 */
export function PowerOutage({ segment, facts, locale }: { segment: SesPowerSegment; facts: PowerFacts; locale: Locale }) {
  const messages = getMessages();
  const t = messages.sesPower.outage;
  const business = segment === "business";
  const { outage } = facts;
  const critical = outage.mode === "critical";
  // From 50 kW: the critical load; from 150 kW: an industrial BESS (owner, 2026-12-02).
  const lead = outage.bess ? t.lead.bess : critical ? t.lead.critical : business ? t.lead.business : outage.included ? t.lead.includedHome : t.lead.optional;
  const batteryText = outage.bess ? t.batteryTextBess : business ? t.batteryTextBusiness : t.batteryText;
  const power = formatPower(facts.kw, locale);
  const batteryTitle = outage.bess ? t.batteryBess : outage.included ? t.batteryIncluded : t.batteryOptional;
  const batteryNote = outage.bess ? [t.bessNote, outage.moreSystems ? t.moreSystems : ""].join(" ").trim() : outage.included ? t.includedNote : t.optionalNote;

  return (
    <Panel as="section" variant="dark" panelClassName="bg-ink-glow" id={anchors.powerOutage} aria-labelledby={titleId} className="scroll-mt-28 pt-section-sm lg:pt-section">
      <Container inPanel className="grid grid-cols-1 gap-section-head-sm py-panel-y-sm lg:grid-cols-12 lg:gap-10 lg:py-panel-y">
        <div className="flex flex-col gap-8 lg:col-span-5">
          <Reveal>
            <SectionHeader
              tone="dark"
              eyebrow={t.eyebrow}
              title={format(t.title[segment], { kw: formatNumber(facts.kw, locale), power })}
              titleId={titleId}
              lead={lead}
            />
          </Reveal>
          <Reveal delay={0.06}>
            <div className="flex flex-col items-start gap-4 rounded-card bg-white p-card-sm text-ink lg:p-card">
              <span aria-hidden className="flex size-12 items-center justify-center rounded-full border border-line text-ink">
                <BatteryCharging className="size-5" strokeWidth={1.7} />
              </span>
              <Heading as="h3" size="h3" className="text-ink">
                {t.batteryTitle}
              </Heading>
              <p className="text-body leading-relaxed text-muted">{batteryText}</p>
              <Button
                href={`${localizePath(routes.calculators.sesPayback, locale)}#${anchors.calculator}`}
                variant="dark"
                icon={<ArrowUpRight aria-hidden className="size-4.5" />}
              >
                {t.batteryCta}
              </Button>
              {outage.bess ? <ArrowLink href={localizePath(products.lithiumvalley.href, locale)}>{t.bessLink}</ArrowLink> : null}
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="min-w-0 lg:col-span-7">
          <PowerOutagePlanner
            kw={facts.kw}
            powerText={power}
            mode={outage.mode}
            criticalChips={outage.criticalChips.map((kw, index) => ({ kw, percent: Math.round(criticalShares[index] * 100) }))}
            nationalYield={nationalYield}
            appliances={appliances.map((item) => ({ id: item.id, name: item.name[locale], powerW: item.powerW }))}
            sets={powerLoadSets.map((set) => ({ id: set.id, label: t.sets[set.id], appliances: set.appliances }))}
            initial={outage.initial}
            custom={outage.custom}
            batteries={outage.options}
            defaultBattery={outage.defaultIndex}
            usableShare={usableShare}
            labels={{
              loadsTitle: t.loadsTitle,
              setsLabel: t.setsLabel,
              custom: t.sets.custom,
              appliancesLabel: t.appliancesLabel,
              other: t.other,
              otherHint: t.otherHint,
              batteryTitle,
              batteryNote,
              critical: { title: t.criticalTitle, label: t.criticalLabel, hint: t.criticalHint, chips: t.criticalChips, chip: t.criticalChip },
              batteryOption: t.batteryOption,
              batteryNone: t.batteryNone,
              results: t.results,
              chargeNote: t.chargeNote,
              whereNational: t.whereNational,
              summary: t.summary,
              summaryNight: t.summaryNight,
              unitW: messages.units.W,
              unitKw: messages.units.kW,
              unitKwh: messages.units.kWh,
              unitH: messages.units.h,
            }}
          />
          <p className="mt-4 text-caption text-muted-dark">{critical ? t.noteCritical : t.note}</p>
        </Reveal>
      </Container>
    </Panel>
  );
}
