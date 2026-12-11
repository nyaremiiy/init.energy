import type { Metadata } from "next";
import Image from "next/image";

import { ArticleBlock, articleH2, articleText, InlineContent } from "@/components/blog/article-blocks";
import { ArticleFeedback } from "@/components/blog/article-feedback";
import { ArticleMeta } from "@/components/blog/article-meta";
import { ArticleShare } from "@/components/blog/article-share";
import { SectionLink } from "@/components/blog/section-link";
import { Container } from "@/components/layout/container";
import { LeadSection } from "@/components/sections/LeadSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Eyebrow } from "@/components/ui/eyebrow";
import { InlineLink } from "@/components/ui/inline-link";
import { authorById } from "@/content/authors";
import { blogArticlePath } from "@/content/blog-index";
import { blogSectionById } from "@/content/blog-sections";
import { anchors, routes } from "@/content/routes";
import { localizePath } from "@/i18n/config";
import { getMessagesFor } from "@/i18n/messages";
import { relatedArticles, type Article } from "@/lib/blog/articles";
import { fixedHeadings, inlineText } from "@/lib/blog/parse";
import { blogTitle } from "@/lib/blog/title";
import { formatLongDate } from "@/lib/format";
import { format } from "@/lib/messages";
import { absoluteUrl, buildMetadata } from "@/lib/seo/metadata";
import { blogPostingSchema, breadcrumbSchema, faqPageSchema, organizationSchema } from "@/lib/seo/schema";

export function blogArticleMetadata(article: Article): Metadata {
  const t = getMessagesFor(article.locale).blog;
  const metadata = buildMetadata({
    title: blogTitle(article.meta.title, t.titleSuffix),
    description: article.meta.description,
    path: blogArticlePath(article.slug),
    locale: article.locale,
  });
  // Shares and search read the page as an article with its dates (og:type article).
  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      type: "article",
      publishedTime: article.meta.published,
      modifiedTime: article.meta.updated,
    },
  };
}

/** Author shown on the page: a known engineer, or the neutral «Інженер INIT ENERGY» while `author: TODO`. */
function articleAuthor(article: Article) {
  const t = getMessagesFor(article.locale).blog;
  const author = authorById(article.meta.author);
  return author
    ? { name: author.name[article.locale], role: author.role[article.locale], about: author.about[article.locale], person: true }
    : { name: t.authorFallback, role: "", about: t.authorFallbackAbout, person: false };
}

/**
 * Blog article (structure.png, 14 blocks): the author writes only the Markdown file; breadcrumbs, the label,
 * byline, contents, «Підберемо систему…», the author line, «Читайте також» and the lead form come from here.
 * No cards, icons, accordions or sticky blocks: plain text on the site container.
 */
/** Article H2 with the «copy link to this section» button (not for «Коротко»). `anchor` — the section's id when it differs from the heading's. */
function SectionHeading({ id, anchor = id, title }: { id: string; anchor?: string; title: string }) {
  return (
    <div className="group/heading flex items-start gap-3">
      <h2 id={id} className={articleH2}>
        {title}
      </h2>
      <SectionLink anchor={anchor} title={title} />
    </div>
  );
}

export function BlogArticlePage({ article }: { article: Article }) {
  const { locale, meta } = article;
  const messages = getMessagesFor(locale);
  const t = messages.blog;
  const section = blogSectionById(meta.section);
  const author = articleAuthor(article);
  const updated = formatLongDate(meta.updated, locale);
  const url = absoluteUrl(article.path);
  const blogHref = localizePath(routes.blog, locale);
  const sectionHref = `${blogHref}#${section.id}`;
  const related = relatedArticles(article);
  const authorName = author.role ? `${author.name}, ${author.role}` : author.name;

  const crumbs = [
    { name: t.home, href: localizePath(routes.home, locale) },
    { name: t.title, href: blogHref },
    { name: section.label[locale], href: sectionHref },
    { name: meta.title },
  ];

  return (
    <>
      <JsonLd data={organizationSchema(locale)} />
      <JsonLd
        data={blogPostingSchema(locale, {
          headline: meta.title,
          description: meta.description,
          url,
          datePublished: meta.published,
          dateModified: meta.updated,
          image: meta.cover,
          author: author.person ? { name: author.name, jobTitle: author.role } : { name: messages.meta.siteName },
        })}
      />
      <JsonLd data={breadcrumbSchema(crumbs.map((crumb) => ({ name: crumb.name, url: absoluteUrl(crumb.href ?? article.path) })))} />
      <JsonLd data={faqPageSchema(article.faq.map((item) => ({ question: item.question, answer: item.answer.map((block) => (block.type === "paragraph" ? inlineText(block.content) : "")).join(" ") })))} />

      <main className="pb-section-sm lg:pb-section">
        <article aria-labelledby="article-title">
          {/* 01–05: breadcrumbs, section label, H1, intro, byline. The top padding clears the fixed header. */}
          <Container className="flex flex-col items-start gap-6 pt-36 lg:pt-48">
            <Breadcrumbs label={t.breadcrumbsLabel} items={crumbs} />
            <Eyebrow>{section.label[locale]}</Eyebrow>
            <h1 id="article-title" className="font-heading text-hero-sm leading-none font-semibold tracking-tight text-ink md:text-hero-md lg:text-hero">
              {meta.title}
            </h1>
            <p className="text-lead leading-relaxed text-muted">
              <InlineContent nodes={article.intro} locale={locale} />
            </p>
            <ArticleMeta locale={locale} date={meta.updated} minutes={article.minutes} author={authorName} className="w-full border-t border-line pt-6" />
          </Container>

          {/* 06: cover 21:9 — the LCP image. Only when the owner gives a photo (`cover`); otherwise no block
              and no placeholder (owner, 2026-12-04: articles go without photos by default). */}
          {meta.cover ? (
            <Container className="pt-10">
              <figure className="flex flex-col gap-3">
                <div className="relative aspect-21/9 overflow-clip rounded-card bg-surface">
                  <Image src={meta.cover} alt={meta.coverAlt ?? ""} fill priority sizes="(min-width: 1440px) 1408px, 100vw" className="object-cover" />
                </div>
                {meta.coverCaption ? <figcaption className="text-small text-muted">{meta.coverCaption}</figcaption> : null}
              </figure>
            </Container>
          ) : null}

          <Container className="flex flex-col gap-section-head-sm pt-section-sm lg:gap-section-head lg:pt-section">
            {/* 07: «Коротко» */}
            <section aria-labelledby="korotko" className="flex flex-col gap-4">
              <h2 id="korotko" className={articleH2}>
                {fixedHeadings[locale].summary}
              </h2>
              <ul className={`flex list-disc flex-col gap-2 pl-6 ${articleText} marker:text-muted`}>
                {article.summary.map((item, index) => (
                  <li key={index} className="pl-1">
                    <InlineContent nodes={item} locale={locale} />
                  </li>
                ))}
              </ul>
            </section>

            {/* 08: contents from the H2s */}
            <nav aria-label={t.tocLabel} className="flex flex-col gap-4">
              <Eyebrow as="p">{t.toc}</Eyebrow>
              <ol className={`flex list-decimal flex-col gap-2 pl-6 ${articleText} marker:text-muted`}>
                {article.sections.map((item) => (
                  <li key={item.id} className="pl-1">
                    <InlineLink href={`#${item.id}`} className="font-normal">
                      {item.title}
                    </InlineLink>
                  </li>
                ))}
              </ol>
            </nav>

            {/* 09: sections */}
            {article.sections.map((item) => (
              <section key={item.id} aria-labelledby={item.id} className="flex scroll-mt-28 flex-col gap-4">
                <SectionHeading id={item.id} title={item.title} />
                {item.blocks.map((block, index) => (
                  <ArticleBlock key={index} block={block} locale={locale} />
                ))}
              </section>
            ))}

            {/* 10: «Підберемо систему…» — the section's commercial page (SILO) and the lead form. */}
            <section aria-labelledby="pidberemo" className="flex flex-col gap-4">
              <SectionHeading id="pidberemo" title={section.ctaTitle[locale]} />
              <p className={articleText}>
                {section.ctaText[locale]} <InlineLink href={localizePath(section.href, locale)}>{section.hrefLabel[locale]}</InlineLink>.
              </p>
              <p className={articleText}>
                <InlineLink href={`#${anchors.contacts}`}>{t.leadLink}</InlineLink>
              </p>
            </section>

            {/* 11: FAQ (FAQPage JSON-LD from the same data) */}
            <section id={anchors.faq} aria-labelledby="faq-title" className="flex scroll-mt-28 flex-col gap-4">
              <SectionHeading id="faq-title" anchor={anchors.faq} title={fixedHeadings[locale].faq} />
              {article.faq.map((item) => (
                <div key={item.question} className="flex flex-col gap-2 pt-4">
                  <h3 className="font-heading text-h3-sm font-semibold tracking-tight text-ink">{item.question}</h3>
                  {item.answer.map((block, index) => (
                    <ArticleBlock key={index} block={block} locale={locale} />
                  ))}
                </div>
              ))}
            </section>

            {/* After the FAQ: «Стаття була корисною?» and «Поділитися статтею», lines above, between and below. */}
            <div className="flex flex-col divide-y divide-line border-y border-line">
              <ArticleFeedback slug={article.slug} />
              <ArticleShare url={url} title={meta.title} description={meta.description} slug={article.slug} />
            </div>

            {/* 12: author line */}
            <p className="-mt-4 text-small text-muted lg:-mt-8">
              <span className="font-medium text-ink">{t.authorLabel}</span>{" "}
              {/* «… Оновлено 3 грудня 2026 р..» → one full stop when the date already ends with one. */}
              {format(t.authorLine, { author: authorName, about: author.about, date: updated }).replace(/\.\.$/, ".")}
            </p>

            {/* 13: «Читайте також» */}
            {related.length ? (
              <section aria-labelledby="related-title" className="flex flex-col gap-4">
                <SectionHeading id="related-title" title={t.related} />
                <ul className={`flex list-disc flex-col gap-2 pl-6 ${articleText} marker:text-muted`}>
                  {related.map((item) => (
                    <li key={item.slug} className="pl-1">
                      <InlineLink href={item.path} className="font-normal">
                        {item.meta.title}
                      </InlineLink>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </Container>
        </article>

        {/* 14 */}
        <LeadSection defaultObjectType={section.objectType} />
      </main>
    </>
  );
}
