import type { Metadata } from "next";

import { Container } from "@/components/layout/container";
import { articleH2, articleText, InlineContent } from "@/components/blog/article-blocks";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { InlineLink } from "@/components/ui/inline-link";
import { blogSections } from "@/content/blog-sections";
import { routes } from "@/content/routes";
import { localizePath, type Locale } from "@/i18n/config";
import { getMessagesFor } from "@/i18n/messages";
import { getArticles } from "@/lib/blog/articles";
import { formatLongDate } from "@/lib/format";
import { absoluteUrl, buildMetadata } from "@/lib/seo/metadata";
import { blogSchema, breadcrumbSchema } from "@/lib/seo/schema";

export function blogMetadata(locale: Locale): Metadata {
  const t = getMessagesFor(locale).blog;
  return buildMetadata({ title: t.metaTitle, description: t.metaDescription, path: routes.blog, locale });
}

/**
 * /blog/: as plain as an article. H1, one-sentence intro, links to the 4 sections (anchors on this page,
 * no JS) and under each section its articles — title, intro, date. No photo cards.
 */
export function BlogPage({ locale }: { locale: Locale }) {
  const t = getMessagesFor(locale).blog;
  const articles = getArticles(locale);
  const path = localizePath(routes.blog, locale);
  const home = localizePath(routes.home, locale);

  return (
    <>
      <JsonLd
        data={blogSchema(locale, {
          name: t.metaTitle,
          description: t.metaDescription,
          url: absoluteUrl(path),
          posts: articles.map((article) => ({ headline: article.meta.title, url: absoluteUrl(article.path), datePublished: article.meta.published })),
        })}
      />
      <JsonLd data={breadcrumbSchema([{ name: t.home, url: absoluteUrl(home) }, { name: t.title, url: absoluteUrl(path) }])} />

      <main className="pb-section-sm lg:pb-section">
        <Container className="flex flex-col items-start gap-6 pt-36 lg:pt-48">
          <Breadcrumbs label={t.breadcrumbsLabel} items={[{ name: t.home, href: home }, { name: t.title }]} />
          <h1 className="font-heading text-hero-sm leading-none font-semibold tracking-tight text-ink md:text-hero-md lg:text-hero">{t.title}</h1>
          <p className="text-lead leading-relaxed text-muted">{t.lead}</p>
          <nav aria-label={t.sectionsLabel} className="w-full border-t border-line pt-6">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-lead">
              {blogSections.map((section) => (
                <li key={section.id}>
                  <InlineLink href={`#${section.id}`}>{section.label[locale]}</InlineLink>
                </li>
              ))}
            </ul>
          </nav>
        </Container>

        <Container className="flex flex-col gap-section-head-sm pt-section-sm lg:gap-section-head lg:pt-section">
          {blogSections.map((section) => {
            const items = articles.filter((article) => article.meta.section === section.id);
            return (
              <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`} className="flex scroll-mt-28 flex-col gap-4">
                <h2 id={`${section.id}-title`} className={articleH2}>
                  {section.label[locale]}
                </h2>
                {items.length ? (
                  <ul className="flex flex-col border-b border-line">
                    {items.map((article) => (
                      <li key={article.slug} className="flex flex-col gap-2 border-t border-line py-6">
                        <h3 className="font-heading text-h3-sm font-semibold tracking-tight text-ink">
                          <InlineLink href={article.path} className="font-semibold">
                            {article.meta.title}
                          </InlineLink>
                        </h3>
                        <p className={`${articleText} text-muted`}>
                          <InlineContent nodes={article.intro} locale={locale} />
                        </p>
                        <p className="text-small text-muted">
                          <time dateTime={article.meta.updated}>{formatLongDate(article.meta.updated, locale)}</time>
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className={`${articleText} text-muted`}>{t.empty}</p>
                )}
              </section>
            );
          })}
        </Container>
      </main>
    </>
  );
}
