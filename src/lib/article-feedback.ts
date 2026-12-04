/**
 * «Стаття була корисною?» and «Поділитися» kept in a JSONL file on the server (owner 2026-12-04: no database yet,
 * like the leads in storage/leads.jsonl). No personal data at all — no IP, user agent, cookies or names — so it is
 * recorded without cookie consent (the GA4 events still need it). Pure except `appendRecord`; no `@/` imports, so
 * `node --test` and `npm run feedback:report` use it directly.
 */
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";

export const feedbackValues = ["yes", "no"] as const;
export const shareMethods = ["telegram", "viber", "facebook", "copy", "native"] as const;
export type FeedbackValue = (typeof feedbackValues)[number];
export type ShareMethod = (typeof shareMethods)[number];

export type ArticleRecord =
  | { at: string; type: "feedback"; slug: string; locale: "uk" | "en"; value: FeedbackValue }
  | { at: string; type: "share"; slug: string; locale: "uk" | "en"; method: ShareMethod };

export type ArticleEventInput = { type?: unknown; slug?: unknown; locale?: unknown; value?: unknown; method?: unknown };

export function feedbackFile(): string {
  return process.env.ARTICLE_FEEDBACK_FILE ?? path.join(process.cwd(), "storage", "article-feedback.jsonl");
}

/** A record to store, or null when anything is off (unknown article, value, method or locale). */
export function toRecord(input: ArticleEventInput, isKnownSlug: (slug: string, locale: "uk" | "en") => boolean, now = new Date()): ArticleRecord | null {
  const { type, slug, locale } = input;
  if (locale !== "uk" && locale !== "en") return null;
  if (typeof slug !== "string" || !isKnownSlug(slug, locale)) return null;
  const at = now.toISOString();
  if (type === "feedback" && (feedbackValues as readonly unknown[]).includes(input.value)) {
    return { at, type, slug, locale, value: input.value as FeedbackValue };
  }
  if (type === "share" && (shareMethods as readonly unknown[]).includes(input.method)) {
    return { at, type, slug, locale, method: input.method as ShareMethod };
  }
  return null;
}

/** At most `limit` records per `windowMs` from this server process (in memory, no IPs). */
export function createRateLimiter(limit: number, windowMs: number) {
  let times: number[] = [];
  return (now = Date.now()): boolean => {
    times = times.filter((time) => now - time < windowMs);
    if (times.length >= limit) return false;
    times.push(now);
    return true;
  };
}

export async function appendRecord(record: ArticleRecord, file = feedbackFile()): Promise<void> {
  await mkdir(path.dirname(file), { recursive: true });
  await appendFile(file, `${JSON.stringify(record)}\n`, "utf8");
}

/** Lines of the JSONL file; broken lines are skipped. */
export function parseRecords(text: string): ArticleRecord[] {
  return text
    .split("\n")
    .filter((line) => line.trim())
    .flatMap((line) => {
      try {
        const record = JSON.parse(line) as ArticleRecord;
        return record && typeof record.slug === "string" && (record.type === "feedback" || record.type === "share") ? [record] : [];
      } catch {
        return [];
      }
    });
}

export type ReportRow = { slug: string; yes: number; no: number; yesShare: number | null; shares: Record<ShareMethod, number>; sharesTotal: number };

/** Per article: «Так», «Ні», % «Так», shares by channel. `since` limits to records from that moment. */
export function buildReport(records: ArticleRecord[], since?: Date): ReportRow[] {
  const rows = new Map<string, ReportRow>();
  for (const record of records) {
    if (since && new Date(record.at) < since) continue;
    const row =
      rows.get(record.slug) ??
      { slug: record.slug, yes: 0, no: 0, yesShare: null, shares: { telegram: 0, viber: 0, facebook: 0, copy: 0, native: 0 }, sharesTotal: 0 };
    if (record.type === "feedback") row[record.value] += 1;
    else {
      row.shares[record.method] += 1;
      row.sharesTotal += 1;
    }
    rows.set(record.slug, row);
  }
  return [...rows.values()]
    .map((row) => ({ ...row, yesShare: row.yes + row.no ? Math.round((row.yes / (row.yes + row.no)) * 100) : null }))
    .toSorted((a, b) => b.yes + b.no + b.sharesTotal - (a.yes + a.no + a.sharesTotal) || a.slug.localeCompare(b.slug));
}
