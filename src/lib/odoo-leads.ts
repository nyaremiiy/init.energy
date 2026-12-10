import type { StoredLead } from "./lead-storage.ts";

/**
 * Sends leads to the Odoo module «Website Leads Gateway» (init_site_leads).
 * Protocol: docs/integration.md in nyaremiiy/init-odoo-site-leads.
 *
 * Server only: the key lives in ODOO_LEADS_KEY (never NEXT_PUBLIC_).
 */

export type OdooLeadPayload = {
  request_id: string;
  submitted_at: string;
  form: string;
  locale: string;
  name: string;
  phone: string;
  object_type?: string;
  comment?: string;
  product?: string;
  page_url?: string;
  consent: boolean;
  calculator?: { summary?: string; data?: unknown };
  utm: Record<string, string>;
  click_ids: Record<string, string>;
};

export type OdooSendResult =
  | { ok: true; leadId: number; duplicate: boolean; repeat: boolean }
  | { ok: false; kind: "disabled" | "validation" | "rejected" | "unavailable"; detail: string };

const TIMEOUT_MS = 10_000;

const compact = (record: Record<string, string | undefined>) =>
  Object.fromEntries(
    Object.entries(record).filter((entry): entry is [string, string] => Boolean(entry[1])),
  );

function parseJson(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

/** Stored lead → request body for Odoo. Every form field goes along. */
export function buildOdooPayload(lead: StoredLead): OdooLeadPayload {
  const tracking = lead.tracking ?? {};
  let calculator: OdooLeadPayload["calculator"];
  if (lead.calculatorSummary || lead.calculatorData) {
    calculator = {};
    if (lead.calculatorSummary) calculator.summary = lead.calculatorSummary;
    if (lead.calculatorData) calculator.data = parseJson(lead.calculatorData);
  }

  return {
    request_id: lead.id,
    submitted_at: lead.submittedAt,
    form: "lead",
    locale: lead.locale,
    name: lead.name,
    phone: lead.phone,
    object_type: lead.objectType || undefined,
    comment: lead.comment || undefined,
    product: lead.productName || lead.product || undefined,
    page_url: lead.pageUrl || undefined,
    // The form does not submit without the consent checkbox.
    consent: true,
    calculator,
    utm: compact({
      source: tracking.utm_source,
      medium: tracking.utm_medium,
      campaign: tracking.utm_campaign,
      term: tracking.utm_term,
      content: tracking.utm_content,
    }),
    click_ids: compact({
      gclid: tracking.gclid,
      fbclid: tracking.fbclid,
      ttclid: tracking.ttclid,
    }),
  };
}

function settings() {
  const url = process.env.ODOO_LEADS_URL?.trim();
  const key = process.env.ODOO_LEADS_KEY?.trim();
  return url && key ? { url, key } : null;
}

export function isOdooConfigured(): boolean {
  return settings() !== null;
}

export async function sendLeadToOdoo(payload: OdooLeadPayload): Promise<OdooSendResult> {
  const config = settings();
  if (!config) return { ok: false, kind: "disabled", detail: "ODOO_LEADS_URL / ODOO_LEADS_KEY not set" };

  let response: Response;
  try {
    response = await fetch(config.url, {
      method: "POST",
      headers: { Authorization: `Bearer ${config.key}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (error) {
    return { ok: false, kind: "unavailable", detail: String(error) };
  }

  const body = (await response.json().catch(() => null)) as
    | { ok?: boolean; lead_id?: number; duplicate?: boolean; repeat?: boolean; error?: string; fields?: unknown }
    | null;
  if (response.ok && body?.ok && typeof body.lead_id === "number") {
    return {
      ok: true,
      leadId: body.lead_id,
      duplicate: Boolean(body.duplicate),
      repeat: Boolean(body.repeat),
    };
  }
  const detail = `HTTP ${response.status} ${body?.error ?? ""} ${body?.fields ? JSON.stringify(body.fields) : ""}`.trim();
  if (response.status === 422) return { ok: false, kind: "validation", detail };
  if (response.status >= 500 || response.status === 429) return { ok: false, kind: "unavailable", detail };
  // 401 / 400 / 413 / 415: the key or our code; a retry right away will not help.
  return { ok: false, kind: "rejected", detail };
}

/** Lets Odoo show «Працює» for this site right after a deploy. */
export async function pingOdoo(): Promise<boolean> {
  const config = settings();
  if (!config) return false;
  try {
    const response = await fetch(config.url.replace(/\/submit\/?$/, "/ping"), {
      headers: { Authorization: `Bearer ${config.key}` },
      signal: AbortSignal.timeout(5_000),
      cache: "no-store",
    });
    return response.ok;
  } catch {
    return false;
  }
}
