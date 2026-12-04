/**
 * Blog article parser: the one Markdown subset an article may use (docs/blog.md).
 * No dependencies and no `@/` imports, so `node --test` runs it directly.
 * Anything outside the subset, or an article that breaks the structure rules,
 * throws a `BlogError` that names the file and the line — the build stops there.
 */

export type BlogLocale = "uk" | "en";

export type Inline =
  | { type: "text"; value: string }
  | { type: "strong"; children: Inline[] }
  | { type: "link"; href: string; children: Inline[] };

export type Block =
  | { type: "paragraph"; content: Inline[] }
  | { type: "heading"; content: Inline[]; text: string }
  | { type: "list"; ordered: boolean; items: Inline[][] }
  | { type: "table"; head: Inline[][]; rows: Inline[][][] }
  | { type: "image"; src: string; alt: string; caption?: string };

export type ArticleSection = { id: string; title: string; blocks: Block[] };
export type ArticleFaq = { question: string; answer: Block[] };

export type ArticleMeta = {
  title: string;
  description: string;
  section: string;
  author: string;
  published: string;
  updated: string;
  cover?: string;
  coverAlt?: string;
  coverCaption?: string;
  queries: string[];
  related: string[];
};

export type ParsedArticle = {
  meta: ArticleMeta;
  intro: Inline[];
  summary: Inline[][];
  sections: ArticleSection[];
  faq: ArticleFaq[];
  /** Words of the visible text (intro, «Коротко», sections, FAQ). */
  words: number;
};

export type ParseOptions = {
  locale: BlogLocale;
  /** Allowed `section` ids (content/blog-sections.ts). */
  sections: readonly string[];
  /** Allowed `author` ids (content/authors.ts); `TODO` is always allowed. */
  authors: readonly string[];
  /** Whether an internal path (with the trailing slash, no hash) is a page of the site. */
  isKnownPath: (path: string) => boolean;
  /** Whether a file in public/ exists (cover and photos); skipped when omitted. */
  isKnownAsset?: (src: string) => boolean;
  /** Fills `{hours.<set>.<product>}` and `{ses.<kW>.<field>}`; an unknown placeholder is left as is (and reported). */
  fill?: (text: string) => string;
};

export const limits = {
  title: 60,
  description: { min: 140, max: 160 },
  summary: { min: 3, max: 5 },
  // The brief says 3–6, but the owner's first article (unchanged by the brief) has 8 sections.
  sections: { min: 3, max: 8 },
  faq: { min: 3, max: 5 },
  wordsPerMinute: 180,
} as const;

/** Fixed `##` headings: «Коротко» first, FAQ last. */
export const fixedHeadings: Record<BlogLocale, { summary: string; faq: string }> = {
  uk: { summary: "Коротко", faq: "Питання й відповіді" },
  en: { summary: "In short", faq: "Questions and answers" },
};

export class BlogError extends Error {
  constructor(file: string, line: number | null, message: string) {
    super(`${file}${line ? `:${line}` : ""}: ${message}`);
    this.name = "BlogError";
  }
}

const requiredFields = ["title", "description", "section", "author", "published", "updated"] as const;
const optionalFields = ["cover", "coverAlt", "coverCaption", "queries", "related"] as const;
const knownFields: readonly string[] = [...requiredFields, ...optionalFields];

type Line = { text: string; number: number };

/* ---------- transliteration (Ukrainian national system, 2010) ---------- */

const translitMap: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "h", ґ: "g", д: "d", е: "e", є: "ie", ж: "zh", з: "z", и: "y", і: "i", ї: "i", й: "i",
  к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "kh", ц: "ts", ч: "ch",
  ш: "sh", щ: "shch", ь: "", ю: "iu", я: "ia",
};
const wordStart: Record<string, string> = { є: "ye", ї: "yi", й: "y", ю: "yu", я: "ya" };

/** Anchor id from a heading: transliterated, lowercase, words joined with «-». */
export function slugify(text: string): string {
  const lower = text.toLowerCase().replace(/зг/g, "zgh");
  let out = "";
  let previous = " ";
  for (const char of lower) {
    const atStart = !/[\p{L}'’ʼ]/u.test(previous);
    if (char === "'" || char === "’" || char === "ʼ") {
      previous = char;
      continue;
    }
    out += (atStart && wordStart[char]) || (translitMap[char] ?? char);
    previous = char;
  }
  return out
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/* ---------- inline ---------- */

const linkPattern = /^\[([^\]]+)\]\(([^)\s]+)\)/;

function parseInline(source: string, fail: (message: string) => never, links: string[]): Inline[] {
  const nodes: Inline[] = [];
  let text = "";
  const flush = () => {
    if (text) nodes.push({ type: "text", value: text });
    text = "";
  };

  for (let i = 0; i < source.length; ) {
    if (source.startsWith("**", i)) {
      const end = source.indexOf("**", i + 2);
      if (end === -1) fail("незакритий «**» (жирний текст)");
      if (end === i + 2) fail("порожній жирний текст «****»");
      flush();
      nodes.push({ type: "strong", children: parseInline(source.slice(i + 2, end), fail, links) });
      i = end + 2;
      continue;
    }
    if (source[i] === "[") {
      const match = linkPattern.exec(source.slice(i));
      if (!match) fail("непідтримувана розмітка «[»: посилання пишемо як [текст](/шлях/)");
      flush();
      links.push(match[2]);
      nodes.push({ type: "link", href: match[2], children: parseInline(match[1], fail, links) });
      i += match[0].length;
      continue;
    }
    text += source[i];
    i += 1;
  }
  flush();

  for (const node of nodes) {
    if (node.type !== "text") continue;
    if (/[*_`]|<[a-z/!]|\]\(|!\[|~~/i.test(node.value)) fail(`непідтримувана розмітка в тексті: «${node.value.trim().slice(0, 40)}»`);
  }
  return nodes;
}

export function inlineText(nodes: Inline[]): string {
  return nodes.map((node) => (node.type === "text" ? node.value : inlineText(node.children))).join("");
}

/* ---------- blocks ---------- */

const imagePattern = /^!\[([^\]]*)\]\((\S+?)(?:\s+"([^"]*)")?\)$/;

function splitRow(line: string): string[] {
  const inner = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return inner.split("|").map((cell) => cell.trim());
}

type ParseContext = {
  fail: (line: number, message: string) => never;
  links: { href: string; line: number }[];
  images: { src: string; line: number }[];
};

function inline(text: string, line: number, context: ParseContext): Inline[] {
  const links: string[] = [];
  const nodes = parseInline(text, (message) => context.fail(line, message), links);
  for (const href of links) context.links.push({ href, line });
  return nodes;
}

/** One group of lines between blank lines (a `###` heading is a group of its own). */
function parseBlock(lines: Line[], context: ParseContext): Block {
  const first = lines[0];
  const fail: ParseContext["fail"] = context.fail;

  if (first.text.startsWith("### ")) {
    const text = first.text.slice(4).trim();
    if (!text) fail(first.number, "порожній заголовок «###»");
    return { type: "heading", text, content: inline(text, first.number, context) };
  }

  if (first.text.startsWith("|")) {
    for (const line of lines) if (!line.text.startsWith("|")) fail(line.number, "рядок таблиці має починатися з «|»");
    if (lines.length < 3) fail(first.number, "таблиці потрібні заголовок, рядок «|---|» і хоча б один рядок");
    const head = splitRow(first.text);
    const separator = splitRow(lines[1].text);
    if (separator.length !== head.length || !separator.every((cell) => /^:?-{3,}:?$/.test(cell))) {
      fail(lines[1].number, "другий рядок таблиці — роздільник «|---|---|» з тією самою кількістю колонок");
    }
    const rows = lines.slice(2).map((line) => {
      const cells = splitRow(line.text);
      if (cells.length !== head.length) fail(line.number, `у рядку ${cells.length} клітинок, а в заголовку ${head.length}`);
      return cells.map((cell) => inline(cell, line.number, context));
    });
    return { type: "table", head: head.map((cell) => inline(cell, first.number, context)), rows };
  }

  if (/^(- |\d+\. )/.test(first.text)) {
    const ordered = !first.text.startsWith("- ");
    const marker = ordered ? /^\d+\. / : /^- /;
    const items = lines.map((line) => {
      if (!marker.test(line.text)) fail(line.number, ordered ? "усі пункти нумерованого списку — «1. »" : "усі пункти списку — «- »");
      const text = line.text.replace(marker, "").trim();
      if (!text) fail(line.number, "порожній пункт списку");
      return inline(text, line.number, context);
    });
    return { type: "list", ordered, items };
  }

  const image = imagePattern.exec(first.text);
  if (first.text.startsWith("![")) {
    if (!image || lines.length > 1) fail(first.number, "фото пишемо окремим рядком: ![опис](/images/… \"підпис\")");
    if (!image[1].trim()) fail(first.number, "у фото немає опису (alt) у квадратних дужках");
    context.images.push({ src: image[2], line: first.number });
    return { type: "image", alt: image[1].trim(), src: image[2], caption: image[3]?.trim() || undefined };
  }

  for (const line of lines) {
    if (/^(#|>|```|~~~|\* |\+ |<|-{3,}$|\*{3,}$|_{3,}$|\s)/.test(line.text) || line.text.startsWith("- ") || /^\d+\. /.test(line.text) || line.text.startsWith("|") || line.text.startsWith("![")) {
      fail(line.number, `непідтримувана розмітка: «${line.text.trim().slice(0, 40)}» (між різними блоками — порожній рядок)`);
    }
  }
  return { type: "paragraph", content: inline(lines.map((line) => line.text.trim()).join(" "), first.number, context) };
}

function parseBlocks(lines: Line[], context: ParseContext): { block: Block; line: number }[] {
  const blocks: { block: Block; line: number }[] = [];
  let group: Line[] = [];
  const flush = () => {
    if (group.length) blocks.push({ block: parseBlock(group, context), line: group[0].number });
    group = [];
  };
  for (const line of lines) {
    if (!line.text.trim()) {
      flush();
    } else if (line.text.startsWith("### ")) {
      flush();
      group = [line];
      flush();
    } else {
      group.push(line);
    }
  }
  flush();
  return blocks;
}

/* ---------- frontmatter ---------- */

function isDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

const list = (value: string | undefined) =>
  (value ?? "")
    .split(";")
    .map((item) => item.trim())
    .filter(Boolean);

function parseFrontmatter(lines: Line[], file: string, options: ParseOptions, fail: ParseContext["fail"]) {
  if (lines[0]?.text.trim() !== "---") fail(1, "файл має починатися з шапки «---»");
  const end = lines.findIndex((line, index) => index > 0 && line.text.trim() === "---");
  if (end === -1) fail(1, "шапка не закрита другим рядком «---»");

  const values: Record<string, string> = {};
  const fieldLine: Record<string, number> = {};
  for (const line of lines.slice(1, end)) {
    if (!line.text.trim()) continue;
    const match = /^([A-Za-z]+):\s*(.*)$/.exec(line.text);
    if (!match) fail(line.number, "рядок шапки — «поле: значення»");
    const [, key, value] = match;
    if (!knownFields.includes(key)) fail(line.number, `невідоме поле «${key}» (дозволені: ${knownFields.join(", ")})`);
    if (key in values) fail(line.number, `поле «${key}» повторюється`);
    values[key] = value.trim();
    fieldLine[key] = line.number;
  }

  for (const key of requiredFields) {
    if (!values[key]) fail(1, `немає обов'язкового поля «${key}»`);
  }
  const at = (key: string) => fieldLine[key] ?? 1;
  const length = (value: string) => [...value].length;

  if (length(values.title) > limits.title) fail(at("title"), `title довший за ${limits.title} символів (${length(values.title)})`);
  const descriptionLength = length(values.description);
  if (descriptionLength < limits.description.min || descriptionLength > limits.description.max) {
    fail(at("description"), `description має бути ${limits.description.min}–${limits.description.max} символів, зараз ${descriptionLength}`);
  }
  if (!options.sections.includes(values.section)) fail(at("section"), `невідомий section «${values.section}» (дозволені: ${options.sections.join(", ")})`);
  if (values.author !== "TODO" && !options.authors.includes(values.author)) {
    fail(at("author"), `невідомий author «${values.author}» (є: ${[...options.authors, "TODO"].join(", ")})`);
  }
  for (const key of ["published", "updated"] as const) {
    if (!isDate(values[key])) fail(at(key), `${key} — дата у форматі РРРР-ММ-ДД`);
  }
  if (values.updated < values.published) fail(at("updated"), "updated раніше за published");
  if (values.cover) {
    if (!values.cover.startsWith("/")) fail(at("cover"), "cover — шлях від кореня сайту, напр. /images/…");
    if (!values.coverAlt) fail(at("cover"), "до cover потрібен coverAlt (опис фото)");
    if (options.isKnownAsset && !options.isKnownAsset(values.cover)) fail(at("cover"), `файлу ${values.cover} немає в public/`);
  } else if (values.coverAlt || values.coverCaption) {
    fail(at(values.coverAlt ? "coverAlt" : "coverCaption"), "coverAlt і coverCaption — лише разом з cover");
  }
  for (const slug of list(values.related)) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) fail(at("related"), `related: «${slug}» — не slug статті (латиниця й дефіси)`);
  }

  const meta: ArticleMeta = {
    title: values.title,
    description: values.description,
    section: values.section,
    author: values.author,
    published: values.published,
    updated: values.updated,
    cover: values.cover || undefined,
    coverAlt: values.coverAlt || undefined,
    coverCaption: values.coverCaption || undefined,
    queries: list(values.queries),
    related: list(values.related),
  };
  void file;
  return { meta, bodyStart: end + 1 };
}

/* ---------- article ---------- */

function countWords(text: string): number {
  return text.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu)?.length ?? 0;
}

function blockText(block: Block): string {
  switch (block.type) {
    case "paragraph":
    case "heading":
      return inlineText(block.content);
    case "list":
      return block.items.map(inlineText).join(" ");
    case "table":
      return [...block.head, ...block.rows.flat()].map(inlineText).join(" ");
    case "image":
      return block.caption ?? "";
  }
}

export function readingMinutes(words: number): number {
  return Math.max(1, Math.ceil(words / limits.wordsPerMinute));
}

export function parseArticle(source: string, file: string, options: ParseOptions): ParsedArticle {
  const fail: ParseContext["fail"] = (line, message) => {
    throw new BlogError(file, line, message);
  };
  const lines: Line[] = source
    .replace(/^﻿/, "")
    .split(/\r?\n/)
    .map((text, index) => ({ text: text.replace(/\s+$/, ""), number: index + 1 }));

  const { meta, bodyStart } = parseFrontmatter(lines, file, options, fail);
  const fill = options.fill ?? ((text: string) => text);
  const body = lines.slice(bodyStart).map((line) => {
    const text = fill(line.text);
    const left = /\{[^}]*\}/.exec(text);
    if (left) fail(line.number, `невідомий плейсхолдер ${left[0]} (формати: {hours.<набір>.<продукт>}, {ses.<кВт>.<поле>} — потужність має бути серед сторінок /cec/{N}-kvt/)`);
    return { ...line, text };
  });

  // Split by `##` headings.
  const parts: { title: string; line: number; lines: Line[] }[] = [];
  const introLines: Line[] = [];
  for (const line of body) {
    if (/^#{1}\s/.test(line.text) || /^#{4,}/.test(line.text)) fail(line.number, "дозволені лише заголовки «##» і «###» (H1 — поле title)");
    if (line.text.startsWith("## ")) {
      const title = line.text.slice(3).trim();
      if (!title) fail(line.number, "порожній заголовок «##»");
      parts.push({ title, line: line.number, lines: [] });
    } else if (parts.length) {
      parts[parts.length - 1].lines.push(line);
    } else {
      introLines.push(line);
    }
  }

  const context: ParseContext = { fail, links: [], images: [] };
  const intro = parseBlocks(introLines, context);
  if (intro.length !== 1 || intro[0].block.type !== "paragraph") {
    fail(intro[1]?.line ?? intro[0]?.line ?? bodyStart + 1, "до першого «##» має бути рівно один абзац — вступ");
  }

  const fixed = fixedHeadings[options.locale];
  if (parts[0]?.title !== fixed.summary) fail(parts[0]?.line ?? bodyStart + 1, `перший розділ — «## ${fixed.summary}»`);
  const last = parts[parts.length - 1];
  if (parts.length < 2 || last.title !== fixed.faq) fail(last?.line ?? bodyStart + 1, `останній розділ — «## ${fixed.faq}»`);

  // «Коротко»: one bulleted list, 3–5 items.
  const summaryBlocks = parseBlocks(parts[0].lines, context);
  const summaryList = summaryBlocks[0]?.block;
  if (summaryBlocks.length !== 1 || summaryList?.type !== "list" || summaryList.ordered) {
    fail(parts[0].line, `у «${fixed.summary}» — лише один список «- »`);
  }
  if (summaryList.items.length < limits.summary.min || summaryList.items.length > limits.summary.max) {
    fail(parts[0].line, `у «${fixed.summary}» ${limits.summary.min}–${limits.summary.max} пунктів, зараз ${summaryList.items.length}`);
  }

  // Content sections.
  const middle = parts.slice(1, -1);
  if (middle.length < limits.sections.min || middle.length > limits.sections.max) {
    fail(middle[0]?.line ?? last.line, `розділів «##» між «${fixed.summary}» і «${fixed.faq}» — ${limits.sections.min}–${limits.sections.max}, зараз ${middle.length}`);
  }
  const ids = new Set<string>(["faq", "contacts", slugify(fixed.summary)]);
  const sections: ArticleSection[] = middle.map((part) => {
    if (part.title === fixed.summary || part.title === fixed.faq) fail(part.line, `«## ${part.title}» може бути лише один`);
    const blocks = parseBlocks(part.lines, context);
    if (!blocks.length) fail(part.line, `порожній розділ «${part.title}»`);
    blocks.forEach(({ block, line }, index) => {
      if (block.type === "heading" && (!blocks[index + 1] || blocks[index + 1].block.type === "heading")) fail(line, `після «### ${block.text}» немає тексту`);
    });
    let id = slugify(part.title) || "section";
    for (let n = 2; ids.has(id); n += 1) id = `${slugify(part.title)}-${n}`;
    ids.add(id);
    return { id, title: part.title, blocks: blocks.map(({ block }) => block) };
  });

  // FAQ: `### question` + paragraphs, 3–5 pairs.
  const faqBlocks = parseBlocks(last.lines, context);
  const faq: ArticleFaq[] = [];
  for (const { block, line } of faqBlocks) {
    if (block.type === "heading") {
      faq.push({ question: block.text, answer: [] });
    } else if (!faq.length) {
      fail(line, `у «${fixed.faq}» спершу «### питання», потім абзац відповіді`);
    } else if (block.type !== "paragraph") {
      fail(line, `відповідь у «${fixed.faq}» — лише абзаци`);
    } else {
      faq[faq.length - 1].answer.push(block);
    }
  }
  if (faq.length < limits.faq.min || faq.length > limits.faq.max) {
    fail(last.line, `у «${fixed.faq}» ${limits.faq.min}–${limits.faq.max} питань, зараз ${faq.length}`);
  }
  const empty = faq.find((item) => !item.answer.length);
  if (empty) fail(last.line, `на питання «${empty.question}» немає відповіді`);

  // Links: internal pages must exist; in-page anchors and https links are allowed.
  for (const { href, line } of context.links) {
    if (href.startsWith("#") || /^https:\/\//.test(href) || /^(mailto|tel):/.test(href)) continue;
    if (!href.startsWith("/")) fail(line, `посилання «${href}» — шлях від кореня (/…/) або https://`);
    const path = href.split("#")[0].split("?")[0];
    if (!path.endsWith("/")) fail(line, `посилання «${href}»: шлях закінчується на «/»`);
    if (!options.isKnownPath(path)) fail(line, `посилання «${href}»: такої сторінки на сайті немає`);
  }
  for (const { src, line } of context.images) {
    if (!src.startsWith("/")) fail(line, `фото «${src}» — шлях від кореня, напр. /images/…`);
    if (options.isKnownAsset && !options.isKnownAsset(src)) fail(line, `файлу ${src} немає в public/`);
  }

  const introContent = (intro[0].block as Extract<Block, { type: "paragraph" }>).content;
  const words = countWords(
    [
      inlineText(introContent),
      ...summaryList.items.map(inlineText),
      ...sections.flatMap((section) => [section.title, ...section.blocks.map(blockText)]),
      ...faq.flatMap((item) => [item.question, ...item.answer.map(blockText)]),
    ].join(" "),
  );

  return { meta, intro: introContent, summary: summaryList.items, sections, faq, words };
}
