"use server";

import { appendRecord, createRateLimiter, toRecord, type ArticleEventInput } from "@/lib/article-feedback";
import { getArticle } from "@/lib/blog/articles";

// A simple guard against flooding: 30 records a minute per server process (in memory, no IPs).
const allow = createRateLimiter(30, 60_000);

/**
 * «Стаття була корисною?» / «Поділитися» → storage/article-feedback.jsonl (ARTICLE_FEEDBACK_FILE).
 * No personal data, so no cookie consent is needed. Anything invalid is dropped; a write error is never shown.
 */
export async function recordArticleEvent(input: ArticleEventInput): Promise<void> {
  try {
    const record = toRecord(input, (slug, locale) => Boolean(getArticle(slug, locale)));
    if (!record || !allow()) return;
    await appendRecord(record);
  } catch {
    // The page keeps working; the record is just lost.
  }
}
