import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

import { appendRecord, buildReport, createRateLimiter, parseRecords, toRecord } from "./article-feedback.ts";

const known = (slug, locale) => locale === "uk" && slug === "yak-vybraty-invertor";
const now = new Date("2026-12-04T10:00:00Z");

test("valid feedback and share become records without personal data", () => {
  assert.deepEqual(toRecord({ type: "feedback", slug: "yak-vybraty-invertor", locale: "uk", value: "yes" }, known, now), {
    at: "2026-12-04T10:00:00.000Z", type: "feedback", slug: "yak-vybraty-invertor", locale: "uk", value: "yes",
  });
  const share = toRecord({ type: "share", slug: "yak-vybraty-invertor", locale: "uk", method: "telegram", ip: "1.2.3.4" }, known, now);
  assert.deepEqual(Object.keys(share).sort(), ["at", "locale", "method", "slug", "type"]);
});

test("unknown article, value, method, type or locale are rejected", () => {
  assert.equal(toRecord({ type: "feedback", slug: "nema", locale: "uk", value: "yes" }, known), null);
  assert.equal(toRecord({ type: "feedback", slug: "yak-vybraty-invertor", locale: "uk", value: "maybe" }, known), null);
  assert.equal(toRecord({ type: "share", slug: "yak-vybraty-invertor", locale: "uk", method: "email" }, known), null);
  assert.equal(toRecord({ type: "like", slug: "yak-vybraty-invertor", locale: "uk", value: "yes" }, known), null);
  assert.equal(toRecord({ type: "feedback", slug: "yak-vybraty-invertor", locale: "de", value: "yes" }, known), null);
});

test("rate limiter: 30 a minute, then frees up", () => {
  const allow = createRateLimiter(30, 60_000);
  for (let i = 0; i < 30; i += 1) assert.equal(allow(1000), true);
  assert.equal(allow(1000), false);
  assert.equal(allow(61_001), true);
});

test("records append to JSONL and the report counts them, all time and since a date", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "init-energy-feedback-"));
  const file = path.join(dir, "article-feedback.jsonl");
  try {
    const old = { at: "2026-10-01T00:00:00.000Z", type: "feedback", slug: "a", locale: "uk", value: "no" };
    await appendRecord(old, file);
    await appendRecord({ at: "2026-12-01T00:00:00.000Z", type: "feedback", slug: "a", locale: "uk", value: "yes" }, file);
    await appendRecord({ at: "2026-12-02T00:00:00.000Z", type: "share", slug: "a", locale: "uk", method: "viber" }, file);
    const records = parseRecords(`${await readFile(file, "utf8")}not json\n`);
    assert.equal(records.length, 3);
    const [all] = buildReport(records);
    assert.deepEqual([all.yes, all.no, all.yesShare, all.shares.viber, all.sharesTotal], [1, 1, 50, 1, 1]);
    const [recent] = buildReport(records, new Date("2026-11-04T00:00:00Z"));
    assert.deepEqual([recent.yes, recent.no, recent.yesShare], [1, 0, 100]);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
