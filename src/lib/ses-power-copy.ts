import { insolationRegions } from "@/content/insolation";
import type { SesPowerPage } from "@/content/ses-power";
import type { Locale } from "@/i18n/config";
import { getMessagesFor } from "@/i18n/messages";
import { formatDate, formatNumber, pluralWord } from "@/lib/format";
import { format } from "@/lib/messages";
import type { PowerFacts } from "@/lib/ses-power-facts";

const DESCRIPTION_MIN = 140;
const DESCRIPTION_LIMIT = 160;

/**
 * Text of a power page with its numbers filled in: title, description, hero
 * lead and FAQ (the FAQ also feeds FAQPage JSON-LD). Templates live in
 * `messages.sesPower`; every number comes from `powerFacts`.
 */
export function powerValues(facts: PowerFacts, locale: Locale) {
  const n = (value: number) => formatNumber(value, locale);
  const { prev, next } = facts.neighbours;
  const diff = next ?? prev;
  return {
    kw: n(facts.kw),
    panels: n(facts.panels),
    panelsWord: pluralWord(facts.panels, getMessagesFor(locale).units.panel, locale),
    panelMin: n(facts.panelW.min),
    panelMax: n(facts.panelW.max),
    kwMin: n(facts.kwRange.min),
    kwMax: n(facts.kwRange.max),
    area: n(facts.area),
    panelArea: n(facts.panelArea),
    year: n(facts.year),
    month: n(facts.month),
    best: n(facts.best),
    december: n(facts.december),
    low: n(facts.fits.low),
    high: n(facts.fits.high),
    min: n(facts.leastSunny.year),
    max: n(facts.sunniest.year),
    minRegion: facts.leastSunny.region.name[locale],
    maxRegion: facts.sunniest.region.shortName[locale],
    spread: n(facts.spread),
    load: n(facts.houseLoad),
    small: n(facts.batteries.small.roundedKwh),
    big: n(facts.batteries.big.roundedKwh),
    smallHours: n(facts.houseHours.small),
    bigHours: n(facts.houseHours.big),
    julyDay: n(facts.julyDay),
    decDay: n(facts.decDay),
    houseHoursJuly: n(facts.houseHoursJuly),
    ratio: n(facts.ratio),
    savings: n(facts.savings),
    tariff: n(facts.tariff.value),
    ac: n(facts.ac.powerW),
    acHours: n(facts.ac.hours),
    acDay: n(facts.ac.dayKwh),
    prevKw: prev ? n(prev.kw) : "",
    nextKw: next ? n(next.kw) : "",
    prevMonth: prev ? n(prev.month) : "",
    nextMonth: next ? n(next.month) : "",
    prevYear: prev ? n(prev.year) : "",
    nextYear: next ? n(next.year) : "",
    // To the next page (the «9 or 10 kW» question); to the previous one on the largest page.
    panelDiff: diff ? n(Math.abs(diff.panels - facts.panels)) : "",
    monthDiff: diff ? n(Math.abs(diff.month - facts.month)) : "",
    // «Відключення»: the page's default load and battery (above 10 kW — the included one).
    outageLoad: n(Math.round(facts.outage.loadW / 10) / 100),
    outageBattery: n(facts.outage.battery.kwh),
    outageHours: n(facts.outage.hours ?? 0),
  };
}

/** The page's own text (pitch, «Кому підходить», own FAQ) with its numbers filled in. */
export function fillPowerText(text: string, facts: PowerFacts, locale: Locale): string {
  return format(text, powerValues(facts, locale));
}

export function powerTitle(page: SesPowerPage, locale: Locale): string {
  return format(getMessagesFor(locale).sesPower.meta.title[page.segment], { kw: formatNumber(page.kw, locale) });
}

export function powerDescription(page: Pick<SesPowerPage, "segment" | "pitch">, facts: PowerFacts, locale: Locale): string {
  const base = { ...powerValues(facts, locale), count: formatNumber(insolationRegions.length, locale) };
  const values = { ...base, pitch: format(page.pitch[locale], base) };
  const meta = getMessagesFor(locale).sesPower.meta;
  // With the page's own sentence when it fits 140–160 (a different description per page), then
  // the full wording when it fits 160, then the shorter one (larger numbers on bigger plants).
  const pitched = meta.descriptionPitch[page.segment]
    .map((template) => format(template, values))
    .find((text) => text.length >= DESCRIPTION_MIN && text.length <= DESCRIPTION_LIMIT);
  if (pitched) return pitched;
  const variants = meta.description[page.segment].map((template) => format(template, values));
  return variants.find((text) => text.length <= DESCRIPTION_LIMIT) ?? variants[variants.length - 1];
}

/** Facts sentence, the page's own sentence (`pitch`), then the offer. */
export function powerHeroLead(page: Pick<SesPowerPage, "pitch">, facts: PowerFacts, locale: Locale): string {
  const values = powerValues(facts, locale);
  return format(getMessagesFor(locale).sesPower.hero.lead, { ...values, pitch: format(page.pitch[locale], values) });
}

export type PowerFaq = { id: string; question: string; answer: string };

/** Which «does it work during an outage» answer: an optional battery (home up to 10 kW) or the included one. */
function outageAnswer(page: SesPowerPage, facts: PowerFacts): "home" | "includedHome" | "business" {
  if (page.segment === "business") return "business";
  return facts.outage.included ? "includedHome" : "home";
}

export function powerFaq(page: SesPowerPage, facts: PowerFacts, locale: Locale): PowerFaq[] {
  const f = getMessagesFor(locale).sesPower.faq;
  const values = powerValues(facts, locale);
  const item = (id: string, question: string, answer: string): PowerFaq => ({ id, question: format(question, values), answer: format(answer, values) });
  // The page's own three first: they differ from page to page (owner, 2026-11-30), then the shared eight.
  const own = page.faq.map((entry, index) => item(`own-${index + 1}`, entry.question[locale], entry.answer[locale]));
  return [
    ...own,
    item("panels", f.panelsQ, f.panelsA),
    item("area", f.areaQ, f.areaA),
    item("year", f.yearQ, f.yearA),
    item("enough", f.enoughQ[page.segment], f.enoughA[page.segment]),
    item("outage", f.outageQ, f.outageA[outageAnswer(page, facts)]),
    item("no-battery", f.noBatteryQ, f.noBatteryA[page.segment]),
    item("price", f.priceQ, f.priceA),
    item("help", f.helpQ, f.helpA),
  ];
}

/** «Оновлено: 27 листопада 2026» style date of the page revision. */
export function powerUpdated(page: SesPowerPage, locale: Locale): string {
  return formatDate(page.updatedAt, locale);
}
