"use client";

import { Check, Link as LinkIcon, Share2 } from "lucide-react";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { circleClasses } from "@/components/ui/circle-styles";
import { FacebookIcon, TelegramIcon, ViberIcon } from "@/components/ui/social-icons";
import { useMessages } from "@/i18n/client";
import { recordArticleEvent } from "@/app/actions/article-feedback";
import { useLocale } from "@/i18n/client";
import { trackEvent } from "@/lib/analytics";

import { copyText } from "./copy-text";

const noSubscribe = () => () => {};
const canShareNatively = () => typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches;

type Method = "telegram" | "viber" | "facebook" | "copy" | "native";

/** The article URL with UTM, so GA4 shows which messenger a visit came from. */
function shareUrl(url: string, source: string): string {
  const target = new URL(url);
  target.searchParams.set("utm_source", source);
  target.searchParams.set("utm_medium", "share");
  return target.toString();
}

/**
 * «Поділитися статтею»: Telegram, Viber, Facebook (plain share URLs — no third-party scripts or cookies)
 * and «Копіювати посилання». On phones with `navigator.share`: one «Поділитися» button (system share sheet)
 * plus the copy circle. SSR renders the desktop variant; the row keeps 48 px either way (no layout shift).
 */
export function ArticleShare({ url, title, description, slug }: { url: string; title: string; description: string; slug: string }) {
  const t = useMessages().blog.extras;
  const locale = useLocale();
  // SSR renders the desktop row; phones with the system share sheet switch after hydration.
  const native = useSyncExternalStore(noSubscribe, canShareNatively, () => false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const track = (method: Method) => {
    trackEvent({ event: "share", method, slug });
    // Server file (no personal data, works without consent); failures are ignored.
    recordArticleEvent({ type: "share", slug, locale, method }).catch(() => {});
  };

  const copy = async () => {
    if (await copyText(url)) {
      setCopied(true);
      track("copy");
    }
  };

  const shareNative = async () => {
    try {
      await navigator.share({ title, text: description, url: shareUrl(url, "native") });
      track("native");
    } catch {
      // Closed by the visitor.
    }
  };

  const iconProps = { "aria-hidden": true, size: 18, strokeWidth: 1.7 } as const;
  const external = (method: Exclude<Method, "copy" | "native">, href: string, label: string, icon: ReactNode) => (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} onClick={() => track(method)} className={circleClasses({ size: "sm" })}>
      {icon}
    </a>
  );
  const enc = encodeURIComponent;

  const copyButton = (
    <button type="button" onClick={copy} aria-label={t.copyLink} className={circleClasses({ size: "sm", active: copied })}>
      {copied ? <Check {...iconProps} /> : <LinkIcon {...iconProps} />}
    </button>
  );

  return (
    <div className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
      <p className="font-heading text-lead font-semibold text-ink">{t.shareTitle}</p>
      <div className="flex min-h-12 w-full items-center gap-2 sm:w-auto">
        {native ? (
          <Button onClick={shareNative} variant="dark" fullWidth icon={<Share2 {...iconProps} />} className="flex-1 sm:flex-none">
            {t.share}
          </Button>
        ) : (
          <>
            {external("telegram", `https://t.me/share/url?url=${enc(shareUrl(url, "telegram"))}&text=${enc(title)}`, t.shareTelegram, <TelegramIcon className="size-5" />)}
            {external("viber", `viber://forward?text=${enc(`${title} ${shareUrl(url, "viber")}`)}`, t.shareViber, <ViberIcon className="size-5" />)}
            {external("facebook", `https://www.facebook.com/sharer/sharer.php?u=${enc(shareUrl(url, "facebook"))}`, t.shareFacebook, <FacebookIcon className="size-5" />)}
          </>
        )}
        {copyButton}
        <span role="status" className="text-small text-muted empty:-ml-2">
          {copied ? t.copied : ""}
        </span>
      </div>
    </div>
  );
}
