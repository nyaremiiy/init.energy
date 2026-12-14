"use server";

import { validateLeadForm, type LeadFieldErrors } from "@/lib/lead-form-schema";
import { headers } from "next/headers";

import { createStoredLead, saveLead, saveSpam } from "@/lib/lead-storage";
import { clientIp, findSpamReason } from "@/lib/spam-guard";
import { deliverLead, leadAccepted, resendUnsentLeads } from "@/lib/lead-delivery";
import { defaultLocale, locales, type Locale } from "@/i18n/config";
import { getMessagesFor } from "@/i18n/messages";
import { productList } from "@/content/products";

/** «svit-home» (the page slug the form sends) → «SVIT HOME». */
function productNameFor(slug: string): string | undefined {
  if (!slug) return undefined;
  return productList.find((product) => product.href.replace(/\//g, "") === slug.replace(/\//g, ""))?.name;
}

function formLocale(formData: FormData): Locale {
  const value = formData.get("locale");
  return locales.includes(value as Locale) ? (value as Locale) : defaultLocale;
}

export type LeadActionResult = {
  success: boolean;
  errors: LeadFieldErrors;
};

export async function submitLead(
  formData: FormData,
): Promise<LeadActionResult> {
  const locale = formLocale(formData);
  const result = validateLeadForm(
    formData,
    getMessagesFor(locale).leadSection.form,
  );

  if (result.isSpam) {
    return { success: true, errors: {} };
  }

  if (!result.data) {
    return { success: false, errors: result.errors };
  }

  // 1. Local copy first: the lead is kept even if Odoo is down or not configured.
  const lead = createStoredLead(result.data, locale);
  const productName = productNameFor(result.data.product);
  if (productName) lead.productName = productName;

  // Spam checks (spam-guard.ts): kept in spam.jsonl with the reason, not sent to Odoo.
  const spamReason = findSpamReason({
    token: formData.get("formToken") ?? undefined,
    contacts: [result.data.phone],
    texts: [result.data.name, result.data.comment],
    ip: clientIp(await headers()),
  });
  if (spamReason) {
    await saveSpam(lead, spamReason).catch((error) => {
      console.error("[leads] cannot write spam.jsonl:", error);
    });
    return { success: true, errors: {} };
  }
  const saved = await saveLead(lead).then(
    () => true,
    (error) => {
      console.error("[leads] cannot write leads.jsonl:", error);
      return false;
    },
  );

  // 2. Then Odoo, with the same id: a later resend makes no duplicate.
  const sent = await deliverLead(lead);

  // Odoo answers again: send whatever waited in the queue right away.
  if (sent.ok) void resendUnsentLeads().catch(() => {});

  // «Thank you» when Odoo took the lead or it waits in the queue (file) for
  // Odoo. An error only when Odoo refused it or the file could not be written.
  return { success: leadAccepted(saved, sent), errors: {} };
}
