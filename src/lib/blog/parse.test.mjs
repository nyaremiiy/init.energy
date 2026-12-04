import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { BlogError, inlineText, parseArticle, readingMinutes, slugify } from "./parse.ts";

const options = {
  locale: "uk",
  sections: ["ses", "rezervne-zhyvlennya", "nakopychuvachi", "biznes"],
  authors: ["ivan-petrenko"],
  isKnownPath: (path) => ["/svit-home/", "/svit-600/", "/svit-plus-5000/", "/kalkulyator/okupnist-ses/", "/cec/"].includes(path),
  fill: (text) => text.replace(/\{hours\.(\w+)\.(\w+)\}/g, "4,3"),
};

const description = "Як вибрати інвертор для дому: потужність приладів, чиста синусоїда для котла й насоса, 12, 24 чи 48 В, гібридний чи резервний і скільки годин протримає.";

function article({ head = {}, body } = {}) {
  const fields = {
    title: "Як вибрати інвертор",
    description,
    section: "rezervne-zhyvlennya",
    author: "TODO",
    published: "2026-12-03",
    updated: "2026-12-03",
    ...head,
  };
  const front = Object.entries(fields)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${key}: ${value}`)
    .join("\n");
  return `---\n${front}\n---\n\n${body ?? validBody}`;
}

const section = (title, text = "Перше речення — відповідь на заголовок.") => `## ${title}\n\n${text}\n`;
const faq = (n) => Array.from({ length: n }, (_, i) => `### Питання ${i + 1}?\n\nВідповідь ${i + 1}.\n`).join("\n");
const summary = (n) => `## Коротко\n\n${Array.from({ length: n }, (_, i) => `- Пункт ${i + 1}.`).join("\n")}\n`;
const validBody = ["Вступ одним абзацом.\n", summary(3), section("Перший"), section("Другий"), section("Третій"), `## Питання й відповіді\n\n${faq(3)}`].join("\n");

const parse = (source, extra = {}) => parseArticle(source, "test.md", { ...options, ...extra });
const fails = (source, pattern, extra) =>
  assert.throws(() => parse(source, extra), (error) => error instanceof BlogError && pattern.test(error.message), `expected ${pattern}`);

test("the first article parses: 5 points, 8 sections, 5 questions, ~8 min", () => {
  const source = readFileSync(new URL("../../content/blog/yak-vybraty-invertor.md", import.meta.url), "utf8");
  const result = parse(source);
  assert.equal(result.summary.length, 5);
  assert.equal(result.sections.length, 8);
  assert.equal(result.faq.length, 5);
  assert.equal(result.meta.related.length, 3);
  assert.deepEqual(result.sections.map((s) => s.id).slice(0, 2), ["shcho-robyt-invertor", "yaka-potuzhnist-potribna"]);
  const table = result.sections[1].blocks.find((block) => block.type === "table");
  assert.equal(table.head.length, 3);
  assert.equal(table.rows.length, 9);
  assert.ok(readingMinutes(result.words) >= 5 && readingMinutes(result.words) <= 10);
});

test("valid minimal article: intro, sections, FAQ answers, links", () => {
  const result = parse(article({ body: validBody.replace("Перше речення — відповідь на заголовок.", "Див. [SVIT HOME](/svit-home/) і **формулу**.") }));
  assert.equal(inlineText(result.intro), "Вступ одним абзацом.");
  const content = result.sections[0].blocks[0].content;
  assert.deepEqual(content.map((node) => node.type), ["text", "link", "text", "strong", "text"]);
  assert.equal(result.faq[2].question, "Питання 3?");
});

test("slugify: Ukrainian transliteration for anchors", () => {
  assert.equal(slugify("Напруга батареї: 12, 24 чи 48 В"), "napruha-batarei-12-24-chy-48-v");
  assert.equal(slugify("Що брати для квартири, а що для будинку"), "shcho-braty-dlia-kvartyry-a-shcho-dlia-budynku");
  assert.equal(slugify("Їжак і ящик"), "yizhak-i-yashchyk");
  assert.equal(slugify("Згода"), "zghoda");
  assert.equal(slugify("Скільки брати із запасом"), "skilky-braty-iz-zapasom");
});

test("frontmatter: required fields, lengths, section, author, dates", () => {
  fails(article({ head: { title: undefined } }), /test\.md:1: .*title/);
  fails(article({ head: { title: "а".repeat(71) } }), /title довший за 70/);
  fails(article({ head: { description: "Коротко." } }), /description має бути 140–160/);
  fails(article({ head: { section: "blog" } }), /:4: невідомий section/);
  fails(article({ head: { author: "nobody" } }), /невідомий author/);
  fails(article({ head: { published: "2026-13-01" } }), /published — дата/);
  fails(article({ head: { updated: "2026-12-01" } }), /updated раніше/);
  fails(article({ head: { color: "red" } }), /невідоме поле «color»/);
  fails(article({ head: { cover: "/images/x.avif" } }), /coverAlt/);
  fails(article({ head: { cover: "/images/x.avif", coverAlt: "Фото" } }), /немає в public/, { isKnownAsset: () => false });
  assert.doesNotThrow(() => parse(article({ head: { author: "ivan-petrenko" } })));
});

test("structure: summary, sections and FAQ counts", () => {
  fails(article({ body: validBody.replace(summary(3), summary(2)) }), /3–5 пунктів, зараз 2/);
  fails(article({ body: validBody.replace(summary(3), summary(6)) }), /3–5 пунктів, зараз 6/);
  fails(article({ body: validBody.replace(section("Третій"), "") }), /3–8, зараз 2/);
  fails(article({ body: validBody.replace(faq(3), faq(2)) }), /3–5 питань, зараз 2/);
  fails(article({ body: validBody.replace("## Коротко", "## Підсумок") }), /перший розділ — «## Коротко»/);
  fails(article({ body: validBody.replace("## Питання й відповіді", "## FAQ") }), /останній розділ/);
  fails(article({ body: validBody.replace(section("Другий"), "## Другий\n\n") }), /порожній розділ «Другий»/);
  fails(article({ body: `Перший.\n\nДругий абзац.\n\n${validBody.slice(validBody.indexOf("## Коротко"))}` }), /рівно один абзац — вступ/);
});

test("markup outside the subset fails with the line number", () => {
  const withLine = (text) => validBody.replace("Перше речення — відповідь на заголовок.", `Абзац.\n\n${text}`);
  fails(article({ body: withLine("> цитата") }), /test\.md:\d+: непідтримувана розмітка/);
  fails(article({ body: withLine("Текст з `кодом`.") }), /непідтримувана розмітка в тексті/);
  fails(article({ body: withLine("Текст *курсивом*.") }), /непідтримувана розмітка/);
  fails(article({ body: withLine("#### Дрібний заголовок") }), /лише заголовки/);
  fails(article({ body: withLine("**Незакритий жирний") }), /незакритий/);
  fails(article({ body: withLine("| a | b |\n|---|---|\n| 1 |") }), /у рядку 1 клітинок/);
  fails(article({ body: withLine("![](/images/a.avif)") }), /немає опису/);
  // Line number points to the bad line: frontmatter (8 lines) + blank + intro + blank + summary …
  const source = article({ body: withLine("> цитата") });
  const line = source.split("\n").findIndex((text) => text === "> цитата") + 1;
  fails(source, new RegExp(`test\\.md:${line}:`));
});

test("links: unknown internal pages and paths without the slash fail", () => {
  const withLink = (href) => article({ body: validBody.replace("Перше речення — відповідь на заголовок.", `Див. [тут](${href}).`) });
  fails(withLink("/nema-takoi/"), /такої сторінки на сайті немає/);
  fails(withLink("/svit-home"), /закінчується на «\/»/);
  fails(withLink("svit-home/"), /шлях від кореня/);
  assert.doesNotThrow(() => parse(withLink("/kalkulyator/okupnist-ses/#calculator")));
  assert.doesNotThrow(() => parse(withLink("https://example.com/page")));
});

test("placeholders: an unknown one fails", () => {
  const source = article({ body: validBody.replace("Перше речення — відповідь на заголовок.", "≈ {power.house} год") });
  fails(source, /невідомий плейсхолдер \{power\.house\}/);
});

test("reading time: words ÷ 180, rounded up", () => {
  assert.equal(readingMinutes(180), 1);
  assert.equal(readingMinutes(181), 2);
  assert.equal(readingMinutes(0), 1);
});
