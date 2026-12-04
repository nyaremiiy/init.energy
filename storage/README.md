# Local lead storage

Validated form submissions are appended to `leads.jsonl` by the server action.
The data file is ignored by Git because it contains personal data.

This is temporary storage for a persistent Node.js server. Replace it with the
CRM integration before deploying to a serverless or read-only filesystem.

Set `LEAD_STORAGE_FILE` to use a different writable path in a deployed Node.js
environment.

## Blog article feedback

`article-feedback.jsonl` — «Стаття була корисною?» and «Поділитися» on blog articles, one JSON line each:
`{ "at", "type": "feedback" | "share", "slug", "locale", "value" | "method" }`. No personal data (no IP, user agent,
cookies or names). Written by the server action `src/app/actions/article-feedback.ts`; path — `ARTICLE_FEEDBACK_FILE`.
Ignored by Git. Report: `npm run feedback:report`.
