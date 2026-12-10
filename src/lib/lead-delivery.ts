import { readUnsentLeads, saveSendRecord, type StoredLead } from "./lead-storage.ts";
import { buildOdooPayload, isOdooConfigured, sendLeadToOdoo, type OdooSendResult } from "./odoo-leads.ts";

/** Resend window: older leads stay only in the file (handle them by hand). */
export const RESEND_MAX_AGE_HOURS = 72;
export const RESEND_MAX_ATTEMPTS = 12;

/** Sends one stored lead to Odoo and writes the outcome to `leads-sent.jsonl`. */
export async function deliverLead(lead: StoredLead): Promise<OdooSendResult> {
  const result = await sendLeadToOdoo(buildOdooPayload(lead));
  if (result.ok || result.kind !== "disabled") {
    await saveSendRecord({
      id: lead.id,
      at: new Date().toISOString(),
      ok: result.ok,
      ...(result.ok
        ? { leadId: result.leadId, duplicate: result.duplicate, repeat: result.repeat }
        : { error: `${result.kind}: ${result.detail}` }),
    }).catch((error) => console.error("[leads] cannot write leads-sent.jsonl:", error));
  }
  if (!result.ok && result.kind !== "disabled") {
    console.error(`[leads] lead ${lead.id} not sent to Odoo (${result.kind}): ${result.detail}`);
  }
  return result;
}

/**
 * What the visitor is told. When Odoo is connected, only its answer counts: a
 * failed send is an error on the page, even though the lead stays in the file
 * (and the timer resends it). Without Odoo the file is the only place, so
 * saving it there is enough.
 */
export function leadAccepted(saved: boolean, sent: OdooSendResult): boolean {
  if (sent.ok) return true;
  return sent.kind === "disabled" && saved;
}

let resending = false;

/** Sends again the recent leads that Odoo has not accepted yet. Returns how many got through. */
export async function resendUnsentLeads(): Promise<{ tried: number; sent: number }> {
  if (resending || !isOdooConfigured()) return { tried: 0, sent: 0 };
  resending = true;
  try {
    const leads = await readUnsentLeads({
      maxAgeHours: RESEND_MAX_AGE_HOURS,
      maxAttempts: RESEND_MAX_ATTEMPTS,
    });
    let sent = 0;
    for (const lead of leads) {
      const result = await deliverLead(lead);
      if (result.ok) sent += 1;
      else if (result.kind === "unavailable") break; // Odoo is down: try the rest next time
    }
    return { tried: leads.length, sent };
  } finally {
    resending = false;
  }
}
