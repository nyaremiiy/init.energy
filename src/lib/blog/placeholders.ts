/**
 * `{ses.<kW>.<field>}` in blog articles: figures of the plant-size pages (/cec/{N}-kvt/), so an article
 * and the page never disagree. Pure (no `@/` imports) for `node --test`; the values come from
 * `powerFacts` in lib/blog/articles.ts. An unknown size or field stays in the text and the parser
 * reports it with the line (lib/blog/parse.ts).
 */
export const sesFields = ["panels", "area", "year", "month", "june", "december", "fitsLow", "fitsHigh", "least", "most", "ratio", "savings"] as const;
export type SesField = (typeof sesFields)[number];
export type SesValues = Record<SesField, number>;

export function fillSes(text: string, valuesFor: (kw: number) => SesValues | undefined, format: (value: number) => string): string {
  return text.replace(/\{ses\.(\d+(?:\.\d+)?)\.(\w+)\}/g, (match, kw: string, field: string) => {
    const values = valuesFor(Number(kw));
    if (!values || !(sesFields as readonly string[]).includes(field)) return match;
    return format(values[field as SesField]);
  });
}
