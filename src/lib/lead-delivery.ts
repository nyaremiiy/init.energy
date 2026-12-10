import { readUnsentLeads, saveSendRecord, type StoredLead } from "./lead-storage.ts";
import { buildOdooPayload, isOdooConfigured, pingOdoo, sendLeadToOdoo, type OdooSendResult } from "./odoo-leads.ts";

/** Queue window: older leads stay only in the file (handle them by hand). */
export const RESEND_MAX_AGE_HOURS = 7 * 24;
/** Odoo refused the lead this many times (key or code problem): stop retrying it. */
export const RESEND_MAX_REJECTIONS = 3;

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
 * What the visitor is told. «Thank you» when Odoo took the lead, or when it is
 * safely in the file and waits for Odoo (Odoo down or not connected). An error
 * only when Odoo refused it (key or code problem) or the lead was not saved.
 */
export function leadAccepted(saved: boolean, sent: OdooSendResult): boolean {
  if (sent.ok) return true;
  return saved && (sent.kind === "unavailable" || sent.kind === "disabled");
}

let resending = false;

/**
 * Sends the queue (leads Odoo has not accepted yet) if Odoo answers. While Odoo
 * is down nothing is written: the leads just wait. Returns how many were waiting
 * and how many got through.
 */
export async function resendUnsentLeads(): Promise<{ queued: number; sent: number }> {
  if (resending || !isOdooConfigured()) return { queued: 0, sent: 0 };
  resending = true;
  try {
    const leads = await readUnsentLeads({
      maxAgeHours: RESEND_MAX_AGE_HOURS,
      maxRejections: RESEND_MAX_REJECTIONS,
    });
    if (leads.length === 0 || !(await pingOdoo())) return { queued: leads.length, sent: 0 };
    let sent = 0;
    for (const lead of leads) {
      const result = await deliverLead(lead);
      if (result.ok) sent += 1;
      else if (result.kind === "unavailable") break; // Odoo went down again: the rest next time
    }
    return { queued: leads.length, sent };
  } finally {
    resending = false;
  }
}
