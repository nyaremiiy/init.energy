import { resendUnsentLeads } from "./lead-delivery.ts";
import { isOdooConfigured, pingOdoo } from "./odoo-leads.ts";

const FIRST_RUN_MS = 10_000;
const INTERVAL_MS = 60_000;

/**
 * On server start: tells Odoo the site is alive (status «Працює») and then,
 * every minute, sends the queue (leads Odoo has not accepted yet, from
 * leads.jsonl) as soon as Odoo answers. Does nothing until ODOO_LEADS_URL /
 * ODOO_LEADS_KEY are set.
 */
export function startLeadResend() {
  if (!isOdooConfigured()) {
    console.info("[leads] ODOO_LEADS_URL / ODOO_LEADS_KEY not set: leads are saved to leads.jsonl only");
    return;
  }

  void pingOdoo().then((ok) => {
    if (!ok) console.warn("[leads] Odoo ping failed: check ODOO_LEADS_URL / ODOO_LEADS_KEY");
  });

  let waiting = 0;
  const run = () =>
    resendUnsentLeads()
      .then(({ queued, sent }) => {
        if (sent) console.info(`[leads] sent ${sent} of ${queued} queued leads to Odoo`);
        else if (queued && queued !== waiting) console.warn(`[leads] Odoo does not answer: ${queued} leads wait in the queue`);
        waiting = queued - sent;
      })
      .catch((error) => console.error("[leads] queue send failed:", error));

  setTimeout(run, FIRST_RUN_MS).unref();
  setInterval(run, INTERVAL_MS).unref();
}
