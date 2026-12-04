import Image from "next/image";
import { Fragment } from "react";

import { InlineLink } from "@/components/ui/inline-link";
import { localizePath, type Locale } from "@/i18n/config";
import { inlineText, type Block, type Inline } from "@/lib/blog/parse";

/**
 * The article Markdown subset rendered with site tokens (lib/blog/parse.ts): paragraphs, H3, lists,
 * tables (a table from md, blocks on phones), photos with a caption, bold text and links.
 */
export const articleText = "text-lead leading-relaxed text-ink";
export const articleH2 = "font-heading text-h2-sm font-semibold tracking-tight text-ink";
const articleH3 = "font-heading text-h3-sm font-semibold tracking-tight text-ink";

/** Internal links are written as Ukrainian paths; on English pages they lead to the English page when there is one. */
function href(link: string, locale: Locale): string {
  return link.startsWith("/") ? localizePath(link, locale) : link;
}

export function InlineContent({ nodes, locale }: { nodes: Inline[]; locale: Locale }) {
  return (
    <>
      {nodes.map((node, index) => {
        if (node.type === "text") return <Fragment key={index}>{node.value}</Fragment>;
        if (node.type === "strong") {
          return (
            <strong key={index} className="font-semibold">
              <InlineContent nodes={node.children} locale={locale} />
            </strong>
          );
        }
        return (
          <InlineLink key={index} href={href(node.href, locale)}>
            <InlineContent nodes={node.children} locale={locale} />
          </InlineLink>
        );
      })}
    </>
  );
}

function ArticleList({ block, locale }: { block: Extract<Block, { type: "list" }>; locale: Locale }) {
  const Tag = block.ordered ? "ol" : "ul";
  return (
    <Tag className={`${block.ordered ? "list-decimal" : "list-disc"} flex flex-col gap-2 pl-6 ${articleText} marker:text-muted`}>
      {block.items.map((item, index) => (
        <li key={index} className="pl-1">
          <InlineContent nodes={item} locale={locale} />
        </li>
      ))}
    </Tag>
  );
}

/** md+: a table with horizontal lines; phones: one block per row (first cell as its title), no horizontal scroll. */
function ArticleTable({ block, locale }: { block: Extract<Block, { type: "table" }>; locale: Locale }) {
  return (
    <>
      <table className="hidden w-full border-collapse text-left text-small md:table">
        <thead>
          <tr className="border-b border-line text-muted">
            {block.head.map((cell, index) => (
              <th key={index} scope="col" className="py-3 pr-6 align-bottom font-medium last:pr-0">
                <InlineContent nodes={cell} locale={locale} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-b border-line align-top text-ink">
              {row.map((cell, index) =>
                index === 0 ? (
                  <th key={index} scope="row" className="py-4 pr-6 font-medium">
                    <InlineContent nodes={cell} locale={locale} />
                  </th>
                ) : (
                  <td key={index} className="py-4 pr-6 last:pr-0">
                    <InlineContent nodes={cell} locale={locale} />
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="flex flex-col border-b border-line text-small text-ink md:hidden">
        {block.rows.map((row, rowIndex) => (
          <li key={rowIndex} className="flex flex-col gap-1 border-t border-line py-4">
            <p className="font-medium">
              <InlineContent nodes={row[0]} locale={locale} />
            </p>
            {row.slice(1).map((cell, index) =>
              cell.length ? (
                <p key={index}>
                  {inlineText(block.head[index + 1]) ? <span className="text-muted">{inlineText(block.head[index + 1])}: </span> : null}
                  <InlineContent nodes={cell} locale={locale} />
                </p>
              ) : null,
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

export function ArticleBlock({ block, locale }: { block: Block; locale: Locale }) {
  switch (block.type) {
    case "paragraph":
      return (
        <p className={articleText}>
          <InlineContent nodes={block.content} locale={locale} />
        </p>
      );
    case "heading":
      return (
        <h3 className={`${articleH3} pt-4`}>
          <InlineContent nodes={block.content} locale={locale} />
        </h3>
      );
    case "list":
      return <ArticleList block={block} locale={locale} />;
    case "table":
      return <ArticleTable block={block} locale={locale} />;
    case "image":
      // Photos in the text are shown 16:9 (docs/blog.md); lazy, below the cover.
      return (
        <figure className="flex flex-col gap-3">
          <div className="relative aspect-video overflow-clip rounded-card bg-surface">
            <Image src={block.src} alt={block.alt} fill sizes="(min-width: 1440px) 1376px, 100vw" className="object-cover" />
          </div>
          {block.caption ? <figcaption className="text-small text-muted">{block.caption}</figcaption> : null}
        </figure>
      );
  }
}
