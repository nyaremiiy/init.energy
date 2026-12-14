import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * Server-side spam checks for the site forms. A request that fails one of them
 * goes to `storage/spam.jsonl` with the reason, not to Odoo: nothing is lost if
 * a real visitor gets caught, and the bot still gets «ok» so it does not retry.
 *
 * 1. Form token: the form asks the `getFormToken` Server Action for a signed
 *    timestamp when it opens. A request without a valid token did not come
 *    from the form on the page.
 * 2. Time: a person needs more than `MIN_FILL_MS` to fill the form.
 * 3. Contacts from Russia: a +7 number or a `.ru` email in the phone field,
 *    or a +7 number in the message («пишите в WhatsApp +7…»).
 * 4. Links in the message or name.
 * 5. Rate: more than `RATE_LIMIT` requests from one IP in `RATE_WINDOW_MS`.
 */

export const MIN_FILL_MS = 3_000;
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 10 * 60_000;

export type SpamReason =
  | "no-token"
  | "bad-token"
  | "too-fast"
  | "ru-contact"
  | "ru-phone-in-message"
  | "link"
  | "rate-limit";

// A stable secret keeps tokens valid across restarts; the Odoo key is on every
// server already. Without either, a per-process secret (tokens die on restart).
const secret =
  process.env.FORM_TOKEN_SECRET ||
  process.env.ODOO_LEADS_KEY ||
  randomBytes(32).toString("hex");

const sign = (issuedAt: number) =>
  createHmac("sha256", secret).update(`form:${issuedAt}`).digest("base64url");

/** «<issuedAt>.<signature>» */
export function issueFormToken(now = Date.now()): string {
  return `${now}.${sign(now)}`;
}

/** Milliseconds since the token was issued, or null when it is not ours. */
export function tokenAge(token: unknown, now = Date.now()): number | null {
  if (typeof token !== "string") return null;
  const [time, signature] = token.split(".");
  const issuedAt = Number(time);
  if (!Number.isSafeInteger(issuedAt) || !signature) return null;
  const expected = Buffer.from(sign(issuedAt));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) {
    return null;
  }
  return now - issuedAt;
}

const ruEmail = /@[^\s@]+\.ru\b/i;
const ruPhone = /(^|[^\d])\+\s*7[\s()-]*\d{3}/;

/** +7 numbers, also written without the plus: 7 or 8 and 10 more digits (not Ukrainian 0…, 380…). */
export function isRussianContact(value: string): boolean {
  if (ruEmail.test(value) || ruPhone.test(value)) return true;
  if (/[a-z@]/i.test(value)) return false;
  const digits = value.replace(/\D/g, "");
  return digits.length === 11 && /^[78]9/.test(digits);
}

const link = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(ru|xyz|top|click|online|site|shop)\b)/i;

const hits = new Map<string, number[]>();

function overRateLimit(ip: string, now: number): boolean {
  if (!ip) return false;
  const recent = (hits.get(ip) ?? []).filter((at) => now - at < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5_000) {
    for (const [key, times] of hits) {
      if (times.every((at) => now - at >= RATE_WINDOW_MS)) hits.delete(key);
    }
  }
  return recent.length > RATE_LIMIT;
}

export function clientIp(headers: Pick<Headers, "get">): string {
  const forwarded = headers.get("x-forwarded-for");
  return (
    forwarded?.split(",")[0]?.trim() ||
    headers.get("x-real-ip")?.trim() ||
    ""
  );
}

export function findSpamReason(
  input: {
    token: unknown;
    /** Phone field. */
    contacts: string[];
    /** Free text: name, comment. */
    texts: string[];
    ip: string;
  },
  now = Date.now(),
): SpamReason | null {
  if (input.token === undefined || input.token === "") return "no-token";
  const age = tokenAge(input.token, now);
  if (age === null) return "bad-token";
  if (age < MIN_FILL_MS) return "too-fast";
  if (input.contacts.some(isRussianContact)) return "ru-contact";
  if (input.texts.some((text) => ruPhone.test(text) || ruEmail.test(text))) {
    return "ru-phone-in-message";
  }
  if (input.texts.some((text) => link.test(text))) return "link";
  if (overRateLimit(input.ip, now)) return "rate-limit";
  return null;
}
