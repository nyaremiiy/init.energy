import { resendUnsentLeads } from "./lead-delivery.ts";
import { isOdooConfigured, pingOdoo } from "./odoo-leads.ts";

const FIRST_RUN_MS = 30_000;
const INTERVAL_MS = 10 * 60_000;

/**
 * On server start: tells Odoo the site is alive (status «Працює») and, every
 * 10 minutes, resends the leads Odoo has not accepted yet (from leads.jsonl).
 * Does nothing until ODOO_LEADS_URL / ODOO_LEADS_KEY are set.
 */
export function startLeadResend() {
  if (!isOdooConfigured()) {
    console.info("[leads] ODOO_LEADS_URL / ODOO_LEADS_KEY not set: leads are saved to leads.jsonl only");
    return;
  }

  void pingOdoo().then((ok) => {
    if (!ok) console.warn("[leads] Odoo ping failed: check ODOO_LEADS_URL / ODOO_LEADS_KEY");
  });

  const run = () =>
    resendUnsentLeads()
      .then(({ tried, sent }) => {
        if (tried) console.info(`[leads] resent ${sent} of ${tried} unsent leads`);
      })
      .catch((error) => console.error("[leads] resend failed:", error));

  setTimeout(run, FIRST_RUN_MS).unref();
  setInterval(run, INTERVAL_MS).unref();
}
