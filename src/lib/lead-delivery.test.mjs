import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

const form = {
  name: "Олег",
  phone: "+380671234567",
  comment: "Потрібна СЕС",
  objectType: "hotel",
  calculatorData: JSON.stringify({ calculator: "quick", selected: { monthlyKwh: 450 } }),
  calculatorSummary: "Будинок · 450 кВт·год/міс. → СЕС 5 кВт",
  product: "svit-home",
  pageUrl: "https://init.energy/svit-home/",
  tracking: { utm_source: "google", utm_term: "сес", gclid: "abc", fbclid: "" },
};

async function withStorage(run) {
  const directory = await mkdtemp(path.join(tmpdir(), "init-energy-delivery-"));
  process.env.LEAD_STORAGE_FILE = path.join(directory, "leads.jsonl");
  process.env.ODOO_LEADS_URL = "https://odoo.test/init_site_leads/submit";
  process.env.ODOO_LEADS_KEY = "isl_test";
  const realFetch = globalThis.fetch;
  try {
    await run(directory);
  } finally {
    globalThis.fetch = realFetch;
    for (const key of ["LEAD_STORAGE_FILE", "ODOO_LEADS_URL", "ODOO_LEADS_KEY"]) delete process.env[key];
    await rm(directory, { recursive: true, force: true });
  }
}

const readJsonl = async (file) =>
  (await readFile(file, "utf8")).trim().split("\n").map((line) => JSON.parse(line));

test("builds the Odoo payload from every form field", async () => {
  const { createStoredLead } = await import("./lead-storage.ts");
  const { buildOdooPayload } = await import("./odoo-leads.ts");
  const lead = createStoredLead(form, "uk");
  const payload = buildOdooPayload(lead);

  assert.equal(payload.request_id, lead.id);
  assert.equal(payload.submitted_at, lead.submittedAt);
  assert.equal(payload.form, "lead");
  assert.equal(payload.locale, "uk");
  assert.equal(payload.object_type, "hotel");
  assert.equal(payload.product, "svit-home");
  assert.equal(payload.consent, true);
  assert.deepEqual(payload.calculator, {
    summary: "Будинок · 450 кВт·год/міс. → СЕС 5 кВт",
    data: { calculator: "quick", selected: { monthlyKwh: 450 } },
  });
  assert.deepEqual(payload.utm, { source: "google", term: "сес" });
  assert.deepEqual(payload.click_ids, { gclid: "abc" });

  const bare = buildOdooPayload(createStoredLead({ ...form, calculatorData: "", calculatorSummary: "", objectType: "" }, "en"));
  assert.equal(bare.calculator, undefined);
  assert.equal(bare.object_type, undefined);
});

test("records the result and resends only what Odoo did not accept", async () => {
  await withStorage(async (directory) => {
    const { createStoredLead, saveLead } = await import("./lead-storage.ts");
    const { deliverLead, resendUnsentLeads } = await import("./lead-delivery.ts");
    const sentFile = path.join(directory, "leads-sent.jsonl");

    const first = createStoredLead(form, "uk");
    const second = createStoredLead({ ...form, phone: "+380501112233" }, "uk");
    await saveLead(first);
    await saveLead(second);

    const bodies = [];
    let odooUp = true;
    let pings = 0;
    globalThis.fetch = async (url, init) => {
      if (String(url).endsWith("/ping")) {
        pings += 1;
        if (!odooUp) throw new TypeError("fetch failed");
        return Response.json({ ok: true, site: "init.energy" });
      }
      const body = JSON.parse(init.body);
      bodies.push(body);
      assert.equal(init.headers.Authorization, "Bearer isl_test");
      if (!odooUp) throw new TypeError("fetch failed");
      return Response.json({ ok: true, lead_id: bodies.length, duplicate: false }, { status: 201 });
    };

    assert.deepEqual(await deliverLead(first), { ok: true, leadId: 1, duplicate: false, repeat: false });
    odooUp = false;
    const failed = await deliverLead(second);
    assert.equal(failed.ok, false);
    assert.equal(failed.kind, "unavailable");

    const records = await readJsonl(sentFile);
    assert.deepEqual(records.map((r) => [r.id, r.ok]), [[first.id, true], [second.id, false]]);

    // Odoo still down: the lead waits, nothing new is written to leads-sent.jsonl.
    for (let i = 0; i < 20; i += 1) assert.deepEqual(await resendUnsentLeads(), { queued: 1, sent: 0 });
    assert.equal((await readJsonl(sentFile)).length, 2);
    assert.equal(pings, 20);

    odooUp = true;
    assert.deepEqual(await resendUnsentLeads(), { queued: 1, sent: 1 });
    assert.equal(bodies.at(-1).request_id, second.id, "resend keeps the same request_id");
    assert.deepEqual(await resendUnsentLeads(), { queued: 0, sent: 0 });
  });
});

test("without Odoo settings the lead stays in the file only", async () => {
  await withStorage(async (directory) => {
    delete process.env.ODOO_LEADS_KEY;
    const { createStoredLead, saveLead } = await import("./lead-storage.ts");
    const { deliverLead, resendUnsentLeads } = await import("./lead-delivery.ts");
    const lead = createStoredLead(form, "uk");
    await saveLead(lead);
    globalThis.fetch = async () => assert.fail("must not call Odoo");

    const result = await deliverLead(lead);
    assert.equal(result.kind, "disabled");
    assert.deepEqual(await resendUnsentLeads(), { queued: 0, sent: 0 });
    assert.equal((await readJsonl(process.env.LEAD_STORAGE_FILE)).length, 1);
    await assert.rejects(readFile(path.join(directory, "leads-sent.jsonl")));
  });
});

test("the queue: Odoo pauses never drop a lead, refusals and old leads do", async () => {
  await withStorage(async () => {
    const { createStoredLead, saveLead, saveSendRecord, readUnsentLeads } = await import("./lead-storage.ts");
    const old = { ...createStoredLead(form, "uk"), submittedAt: new Date(Date.now() - 8 * 24 * 3600_000).toISOString() };
    const refused = createStoredLead(form, "uk");
    const waited = createStoredLead(form, "uk");
    const fresh = createStoredLead(form, "uk");
    for (const lead of [old, refused, waited, fresh]) await saveLead(lead);
    const at = new Date().toISOString();
    for (let i = 0; i < 3; i += 1) {
      await saveSendRecord({ id: refused.id, at, ok: false, error: "rejected: HTTP 401 invalid_key" });
    }
    for (let i = 0; i < 50; i += 1) {
      await saveSendRecord({ id: waited.id, at, ok: false, error: "unavailable: TypeError: fetch failed" });
    }
    const queue = await readUnsentLeads({ maxAgeHours: 7 * 24, maxRejections: 3 });
    assert.deepEqual(queue.map((lead) => lead.id), [waited.id, fresh.id]);
  });
});

test("the visitor sees «Thank you» unless Odoo refused the lead", async () => {
  const { leadAccepted } = await import("./lead-delivery.ts");
  const sent = { ok: true, leadId: 1, duplicate: false, repeat: false };
  assert.equal(leadAccepted(true, sent), true);
  assert.equal(leadAccepted(false, sent), true, "in Odoo even if the file failed");
  assert.equal(leadAccepted(true, { ok: true, leadId: 1, duplicate: true, repeat: false }), true, "a double click is fine");
  assert.equal(leadAccepted(true, { ok: false, kind: "unavailable", detail: "" }), true, "Odoo down: queued");
  assert.equal(leadAccepted(false, { ok: false, kind: "unavailable", detail: "" }), false, "not even in the file");
  for (const kind of ["rejected", "validation"]) {
    assert.equal(leadAccepted(true, { ok: false, kind, detail: "" }), false, kind);
  }
  assert.equal(leadAccepted(true, { ok: false, kind: "disabled", detail: "" }), true, "no Odoo: the file is enough");
  assert.equal(leadAccepted(false, { ok: false, kind: "disabled", detail: "" }), false);
});

test("the CRM gets the readable product name when the site knows it", async () => {
  const { buildOdooPayload } = await import("./odoo-leads.ts");
  const { createStoredLead } = await import("./lead-storage.ts");
  const lead = createStoredLead(form, "uk");
  assert.equal(buildOdooPayload(lead).product, "svit-home");
  assert.equal(buildOdooPayload({ ...lead, productName: "SVIT HOME" }).product, "SVIT HOME");
});
