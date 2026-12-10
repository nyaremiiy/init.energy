// Sends the queue: leads from storage/leads.jsonl that Odoo has not accepted yet
// (not older than 7 days). The server also does this by itself every minute.
//
//   ODOO_LEADS_URL=… ODOO_LEADS_KEY=… npm run leads:resend
//
// Reads LEAD_STORAGE_FILE / LEAD_SENT_FILE like the site does.
import { resendUnsentLeads } from "../src/lib/lead-delivery.ts";
import { isOdooConfigured } from "../src/lib/odoo-leads.ts";

if (!isOdooConfigured()) {
  console.error("Set ODOO_LEADS_URL and ODOO_LEADS_KEY (as on the site server).");
  process.exit(1);
}

const { queued, sent } = await resendUnsentLeads();
console.log(`Queued leads: ${queued}, sent now: ${sent}.`);
process.exit(sent === queued ? 0 : 2);
