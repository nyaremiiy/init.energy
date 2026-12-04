"use client";

import { Check, Link as LinkIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { circleClasses } from "@/components/ui/circle-styles";
import { useMessages } from "@/i18n/client";
import { format } from "@/lib/messages";

import { copyText } from "./copy-text";

/**
 * The button next to an article H2: copies the URL of that section (#anchor) and puts the anchor
 * in the address bar. Desktop with a mouse: shown on hover / focus of the heading row (`can-hover`);
 * touch screens: always visible. Without the Clipboard API it just goes to the anchor.
 */
export function SectionLink({ anchor, title }: { anchor: string; title: string }) {
  const t = useMessages().blog.extras;
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const onClick = async () => {
    const url = `${window.location.origin}${window.location.pathname}#${anchor}`;
    if (await copyText(url)) {
      window.history.replaceState(null, "", `#${anchor}`);
      setCopied(true);
    } else {
      window.location.hash = anchor;
    }
  };

  return (
    <span className="relative inline-flex shrink-0">
      <button
        type="button"
        onClick={onClick}
        aria-label={format(t.copySection, { title })}
        className={`${circleClasses({ size: "xs" })} transition-opacity can-hover:opacity-0 can-hover:group-hover/heading:opacity-100 can-hover:group-focus-within/heading:opacity-100 ${copied ? "can-hover:opacity-100" : ""}`}
      >
        {copied ? <Check aria-hidden size={18} strokeWidth={1.7} /> : <LinkIcon aria-hidden size={18} strokeWidth={1.7} />}
      </button>
      <span role="status" className={copied ? "pointer-events-none absolute right-0 bottom-full mb-2 inline-flex items-center gap-1.5 rounded-tile bg-ink px-3 py-1.5 text-caption font-medium whitespace-nowrap text-white" : "sr-only"}>
        {copied ? (
          <>
            <Check aria-hidden size={14} strokeWidth={1.7} />
            {t.sectionCopied}
          </>
        ) : null}
      </span>
    </span>
  );
}
