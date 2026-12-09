"use server";

import { validateLeadForm, type LeadFieldErrors } from "@/lib/lead-form-schema";
import { createStoredLead, saveLead } from "@/lib/lead-storage";
import { deliverLead } from "@/lib/lead-delivery";
import { defaultLocale, locales, type Locale } from "@/i18n/config";
import { getMessagesFor } from "@/i18n/messages";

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
  const saved = await saveLead(lead).then(
    () => true,
    (error) => {
      console.error("[leads] cannot write leads.jsonl:", error);
      return false;
    },
  );

  // 2. Then Odoo, with the same id: a later resend makes no duplicate.
  const sent = await deliverLead(lead);

  // The visitor sees «Thank you» if the lead is in the file or in Odoo.
  return { success: saved || sent.ok, errors: {} };
}
