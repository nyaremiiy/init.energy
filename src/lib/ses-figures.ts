import { sesPowerPages } from "@/content/ses-power";
import type { Locale } from "@/i18n/config";
import { fillSes, type SesValues } from "@/lib/blog/placeholders";
import { formatNumber } from "@/lib/format";
import { powerFacts } from "@/lib/ses-power-facts";

/**
 * `{ses.<kW>.<field>}`: the figures of /cec/{N}-kvt/ (powerFacts), for the sizes that have a page.
 * Blog articles and niche pages (/rishennya/…) write numbers this way, so they change with the
 * tariff, the panels and the yield together with the power pages.
 */
export function sesValues(kw: number): SesValues | undefined {
  const page = sesPowerPages.find((item) => item.kw === kw);
  if (!page) return undefined;
  const facts = powerFacts(page);
  return {
    panels: facts.panels,
    area: facts.area,
    year: facts.year,
    month: facts.month,
    june: facts.june,
    december: facts.december,
    fitsLow: facts.fits.low,
    fitsHigh: facts.fits.high,
    least: facts.leastSunny.year,
    most: facts.sunniest.year,
    ratio: facts.ratio,
    savings: facts.savings,
  };
}

/** Replaces `{ses.<kW>.<field>}` with the formatted figure; unknown sizes and fields stay as they are. */
export function fillSesFigures(text: string, locale: Locale): string {
  return fillSes(text, sesValues, (value) => formatNumber(value, locale));
}

/** Every string of `value` (deeply) with `{ses.<kW>.<field>}` filled: content records written with placeholders. */
export function fillFigures<T>(value: T, locale: Locale): T {
  if (typeof value === "string") return fillSesFigures(value, locale) as T;
  if (Array.isArray(value)) return value.map((item) => fillFigures(item, locale)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, fillFigures(item, locale)])) as T;
  }
  return value;
}
