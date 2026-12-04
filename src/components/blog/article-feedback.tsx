"use client";

import { Check, ThumbsDown, ThumbsUp } from "lucide-react";
import { useState, useSyncExternalStore } from "react";

import { chipClasses } from "@/components/ui/chip-styles";
import { useMessages } from "@/i18n/client";
import { recordArticleEvent } from "@/app/actions/article-feedback";
import { useLocale } from "@/i18n/client";
import { trackEvent } from "@/lib/analytics";

const storageKey = (slug: string) => `blog-feedback:${slug}`;
const noSubscribe = () => () => {};

function storedAnswer(slug: string): boolean {
  try {
    return Boolean(sessionStorage.getItem(storageKey(slug)));
  } catch {
    // Storage blocked: ask again, nothing breaks.
    return false;
  }
}

/**
 * «Стаття була корисною?»: Так / Ні → `article_feedback` (only with analytics consent), a line in
 * storage/article-feedback.jsonl (server action, no personal data) and «Дякуємо за відповідь».
 * The answer is kept in sessionStorage so the question is not asked twice in a session. No counter on the page.
 */
export function ArticleFeedback({ slug }: { slug: string }) {
  const t = useMessages().blog.extras;
  const locale = useLocale();
  const [clicked, setClicked] = useState(false);
  // SSR shows the question; after hydration an answer from this session replaces it.
  const stored = useSyncExternalStore(noSubscribe, () => storedAnswer(slug), () => false);
  const answered = clicked || stored;

  const answer = (value: "yes" | "no") => {
    trackEvent({ event: "article_feedback", slug, value });
    // Server file (no personal data, works without consent); failures are ignored.
    recordArticleEvent({ type: "feedback", slug, locale, value }).catch(() => {});
    try {
      sessionStorage.setItem(storageKey(slug), value);
    } catch {
      // Storage blocked: the thanks still shows.
    }
    setClicked(true);
  };

  const iconProps = { "aria-hidden": true, size: 18, strokeWidth: 1.7 } as const;

  return (
    <div className="flex min-h-12 flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
      <p className="font-heading text-lead font-semibold text-ink">{t.feedbackTitle}</p>
      <div role="status" className="flex min-h-11 items-center">
        {answered ? (
          <p className="inline-flex items-center gap-2 text-small font-medium text-ink">
            <Check {...iconProps} />
            {t.thanks}
          </p>
        ) : (
          <div className="flex gap-2">
            <button type="button" onClick={() => answer("yes")} className={`${chipClasses({ selected: false })} cursor-pointer gap-2`}>
              <ThumbsUp {...iconProps} />
              {t.yes}
            </button>
            <button type="button" onClick={() => answer("no")} className={`${chipClasses({ selected: false })} cursor-pointer gap-2`}>
              <ThumbsDown {...iconProps} />
              {t.no}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
