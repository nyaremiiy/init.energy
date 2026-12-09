// Sends again the leads from storage/leads.jsonl that Odoo has not accepted yet
// (not older than 72 hours). The server also does this by itself every 10 minutes.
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

const { tried, sent } = await resendUnsentLeads();
console.log(`Unsent leads: ${tried}, sent now: ${sent}.`);
process.exit(sent === tried ? 0 : 2);
