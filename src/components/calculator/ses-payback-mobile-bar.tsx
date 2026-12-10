"use client";

import { ArrowDown } from "lucide-react";
import { useEffect, useState } from "react";

import { useSesPayback } from "@/components/calculator/ses-payback-state";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { useLocale, useMessages } from "@/i18n/client";
import { formatNumber } from "@/lib/format";
import { format } from "@/lib/messages";

const roundTo = (value: number, step: number) => Math.round(value / step) * step;

/**
 * Phones and tablets only (below lg the result card sits under the long form):
 * a slim bar with the live result while the form is on screen and the result
 * card is not. «Result» scrolls to the card. The floating «back to top» button
 * hides while the bar is shown (`body[data-result-bar]` in globals.css).
 */
export function SesPaybackMobileBar({ formId, resultId }: { formId: string; resultId: string }) {
  const locale = useLocale();
  const t = useMessages().sesPayback;
  const { state, result } = useSesPayback();
  const [formVisible, setFormVisible] = useState(false);
  const [resultVisible, setResultVisible] = useState(false);
  const shown = formVisible && !resultVisible;

  useEffect(() => {
    const form = document.getElementById(formId);
    const card = document.getElementById(resultId);
    if (!form || !card) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === form) setFormVisible(entry.isIntersecting);
        if (entry.target === card) setResultVisible(entry.isIntersecting);
      }
    });
    observer.observe(form);
    observer.observe(card);
    return () => observer.disconnect();
  }, [formId, resultId]);

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 1023px)").matches;
    if (shown && mobile) document.body.setAttribute("data-result-bar", "");
    else document.body.removeAttribute("data-result-bar");
    return () => document.body.removeAttribute("data-result-bar");
  }, [shown]);

  const text =
    state.goal === "backup" && result.battery
      ? format(t.mobileBarBackup, {
          kw: formatNumber(result.kw, locale),
          hours: formatNumber(Math.round(result.battery.backupHours * 10) / 10, locale),
        })
      : format(t.mobileBar, {
          kw: formatNumber(result.kw, locale),
          savings: formatNumber(roundTo(result.savingsYear, 100), locale),
        });

  return (
    <div
      aria-label={t.mobileBarLabel}
      role="region"
      inert={!shown}
      className={`fixed inset-x-0 bottom-0 z-40 pb-safe transition-all duration-200 ease-tech lg:hidden ${
        shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0"
      }`}
    >
      <Container className="pb-2">
        <div className="flex items-center justify-between gap-3 rounded-card bg-ink-glow py-2 pr-2 pl-5 text-white shadow-soft">
          <p className="min-w-0 font-heading text-small font-medium tabular-nums">{text}</p>
          <Button
            type="button"
            variant="primary"
            icon={<ArrowDown aria-hidden className="size-4.5" />}
            onClick={() => document.getElementById(resultId)?.scrollIntoView({ behavior: "smooth", block: "start" })}
            className="shrink-0"
          >
            {t.mobileBarButton}
          </Button>
        </div>
      </Container>
    </div>
  );
}
