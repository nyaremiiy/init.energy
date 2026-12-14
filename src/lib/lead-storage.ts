import { appendFile, mkdir, readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";

import type { Locale } from "@/i18n/config";
import type { ValidLead } from "@/lib/lead-form-schema";

/**
 * Every lead is kept on the site server, whatever happens with the CRM:
 *
 * - `leads.jsonl` — one line per lead, written before sending to Odoo, never changed;
 * - `leads-sent.jsonl` — one line per send attempt: `{ id, at, ok, leadId | error }`.
 * - `spam.jsonl` — requests the spam checks stopped, with `spamReason`; not sent to Odoo.
 *
 * A lead without an `ok` line in `leads-sent.jsonl` is the queue: it is sent
 * again as soon as Odoo answers (`lead-delivery.ts`); Odoo recognises the same
 * `id` and makes no duplicate.
 */

export type StoredLead = ValidLead & {
  id: string;
  /** Readable product name for the CRM («SVIT HOME»); `product` keeps the page slug. */
  productName?: string;
  locale: Locale;
  submittedAt: string;
};

export type SendRecord = {
  id: string;
  at: string;
  ok: boolean;
  leadId?: number;
  duplicate?: boolean;
  /** Another request from a contact Odoo already has a lead for (it notified the manager). */
  repeat?: boolean;
  error?: string;
};

// Read on every call: tests and the resend script set the paths at run time.
const storageFile = () =>
  process.env.LEAD_STORAGE_FILE ??
  path.join(process.cwd(), "storage", "leads.jsonl");

const sentFile = () =>
  process.env.LEAD_SENT_FILE ??
  path.join(path.dirname(storageFile()), "leads-sent.jsonl");

async function appendLine(file: string, value: unknown): Promise<void> {
  await mkdir(path.dirname(file), { recursive: true });
  await appendFile(file, `${JSON.stringify(value)}\n`, "utf8");
}

async function readLines<T>(file: string): Promise<T[]> {
  let text: string;
  try {
    text = await readFile(file, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
  const items: T[] = [];
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    try {
      items.push(JSON.parse(line) as T);
    } catch {
      // A broken line (e.g. the disk filled up mid-write) must not hide the others.
    }
  }
  return items;
}

/** Builds the stored lead: the form data plus id, locale and time. */
export function createStoredLead(data: ValidLead, locale: Locale): StoredLead {
  return {
    ...data,
    id: randomUUID(),
    locale,
    submittedAt: new Date().toISOString(),
  };
}

const spamFile = () =>
  process.env.LEAD_SPAM_FILE ??
  path.join(path.dirname(storageFile()), "spam.jsonl");

/** A request the spam checks stopped (`spam-guard.ts`): kept with the reason, never sent to Odoo. */
export async function saveSpam(lead: StoredLead, reason: string): Promise<void> {
  await appendLine(spamFile(), { ...lead, spamReason: reason });
}

export async function saveLead(lead: StoredLead): Promise<void> {
  await appendLine(storageFile(), lead);
}

export async function saveSendRecord(record: SendRecord): Promise<void> {
  await appendLine(sentFile(), record);
}

/** Odoo did not answer: the lead waits in the queue, this attempt does not count. */
const isUnavailable = (record: SendRecord) => !record.ok && (record.error ?? "").startsWith("unavailable");

/**
 * The queue: leads not older than `maxAgeHours` that Odoo has not accepted and
 * has not refused `maxRejections` times (a refusal is our key or code, not a
 * pause in Odoo; «Odoo did not answer» never counts). Oldest first.
 */
export async function readUnsentLeads({
  maxAgeHours,
  maxRejections,
  now = Date.now(),
}: {
  maxAgeHours: number;
  maxRejections: number;
  now?: number;
}): Promise<StoredLead[]> {
  const since = now - maxAgeHours * 3600_000;
  const leads = (await readLines<StoredLead>(storageFile())).filter(
    (lead) => lead.id && Date.parse(lead.submittedAt) >= since,
  );
  if (leads.length === 0) return [];

  const sent = new Set<string>();
  const rejections = new Map<string, number>();
  for (const record of await readLines<SendRecord>(sentFile())) {
    if (record.ok) sent.add(record.id);
    else if (!isUnavailable(record)) rejections.set(record.id, (rejections.get(record.id) ?? 0) + 1);
  }
  return leads.filter(
    (lead) => !sent.has(lead.id) && (rejections.get(lead.id) ?? 0) < maxRejections,
  );
}
