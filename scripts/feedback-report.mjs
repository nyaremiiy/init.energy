// npm run feedback:report — «Стаття була корисною?» and «Поділитися» per blog article, from
// storage/article-feedback.jsonl (or ARTICLE_FEEDBACK_FILE). Only reads the file.
import { readFile } from "node:fs/promises";

import { buildReport, feedbackFile, parseRecords, shareMethods } from "../src/lib/article-feedback.ts";

const file = feedbackFile();
let text = "";
try {
  text = await readFile(file, "utf8");
} catch {
  console.log(`Файлу ${file} ще немає: відгуків і поширень не було.`);
  process.exit(0);
}

const records = parseRecords(text);
const pad = (value, width, left = false) => (left ? String(value).padEnd(width) : String(value).padStart(width));

function print(title, rows) {
  console.log(`\n${title}`);
  if (!rows.length) {
    console.log("  записів немає");
    return;
  }
  const width = Math.max(6, ...rows.map((row) => row.slug.length));
  const head = [pad("Стаття", width, true), pad("Так", 5), pad("Ні", 5), pad("% Так", 6), pad("Поділ.", 7), ...shareMethods.map((m) => pad(m, 9))].join("  ");
  console.log(head);
  console.log("-".repeat(head.length));
  for (const row of rows) {
    console.log(
      [pad(row.slug, width, true), pad(row.yes, 5), pad(row.no, 5), pad(row.yesShare === null ? "—" : `${row.yesShare}%`, 6), pad(row.sharesTotal, 7), ...shareMethods.map((m) => pad(row.shares[m], 9))].join("  "),
    );
  }
}

const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
console.log(`Файл: ${file} — записів: ${records.length}`);
print("За весь час", buildReport(records));
print(`За 30 днів (з ${since.toISOString().slice(0, 10)})`, buildReport(records, since));
