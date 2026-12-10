# Local lead storage

Every validated form submission is appended to `leads.jsonl` by the server action,
before it is sent to Odoo. This is the permanent copy of all leads: lines are never
changed or removed. The result of each send to Odoo is appended to `leads-sent.jsonl`
(`{ id, at, ok, leadId | error }`); leads without an `ok` line are resent
(the queue: every minute as soon as Odoo answers, or `npm run leads:resend`).

Both files are ignored by Git because they contain personal data. They need a
persistent writable disk (not serverless or a read-only filesystem).

Set `LEAD_STORAGE_FILE` (and optionally `LEAD_SENT_FILE`) to use other paths.

## Blog article feedback

`article-feedback.jsonl` — «Стаття була корисною?» and «Поділитися» on blog articles, one JSON line each:
`{ "at", "type": "feedback" | "share", "slug", "locale", "value" | "method" }`. No personal data (no IP, user agent,
cookies or names). Written by the server action `src/app/actions/article-feedback.ts`; path — `ARTICLE_FEEDBACK_FILE`.
Ignored by Git. Report: `npm run feedback:report`.
