import assert from "node:assert/strict";
import test from "node:test";

import { findSpamReason, isRussianContact, issueFormToken } from "./spam-guard.ts";

const now = Date.parse("2026-12-14T10:00:00Z");
const lead = (overrides = {}) => ({
  token: issueFormToken(now - 20_000),
  contacts: ["+380671234567"],
  texts: ["Іван", "Будинок 120 м², котел і насос"],
  ip: "",
  ...overrides,
});

test("a person who filled the form passes", () => {
  assert.equal(findSpamReason(lead(), now), null);
});

test("no token, a forged token or a too fast submit is spam", () => {
  assert.equal(findSpamReason(lead({ token: undefined }), now), "no-token");
  assert.equal(findSpamReason(lead({ token: `${now - 20_000}.forged` }), now), "bad-token");
  assert.equal(findSpamReason(lead({ token: issueFormToken(now - 1_000) }), now), "too-fast");
});

test("Russian contacts and WhatsApp +7 in the text are spam", () => {
  assert.equal(findSpamReason(lead({ contacts: ["+79026994340"] }), now), "ru-contact");
  assert.equal(
    findSpamReason(lead({ texts: ["Вадим", "Могу не ответить, пишите в WhatsApp +79026994340"] }), now),
    "ru-phone-in-message",
  );
  for (const value of ["+7 902 699-43-40", "79026994340", "89026994340", "x@mail.ru"]) {
    assert.equal(isRussianContact(value), true, value);
  }
  for (const value of ["+380671234567", "0671234567", "80671234567", "user@gmail.com"]) {
    assert.equal(isRussianContact(value), false, value);
  }
});

test("links in the text are spam", () => {
  assert.equal(findSpamReason(lead({ texts: ["x", "see https://example.com"] }), now), "link");
});

test("more than 5 requests from one IP in 10 minutes is spam", () => {
  const reasons = Array.from({ length: 6 }, () => findSpamReason(lead({ ip: "203.0.113.9" }), now));
  assert.deepEqual(reasons.slice(0, 5), [null, null, null, null, null]);
  assert.equal(reasons[5], "rate-limit");
});
