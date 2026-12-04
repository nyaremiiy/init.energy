import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BlogArticlePage, blogArticleMetadata } from "@/components/pages/blog-article-page";
import { setRequestLocale } from "@/i18n/server";
import { getArticle, getArticles } from "@/lib/blog/articles";

/** English articles: src/content/blog/{slug}.en.md; any other slug is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return getArticles("en").map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: PageProps<"/en/blog/[slug]">): Promise<Metadata> {
  const article = getArticle((await params).slug, "en");
  return article ? blogArticleMetadata(article) : {};
}

export default async function EnglishBlogArticleRoute({ params }: PageProps<"/en/blog/[slug]">) {
  setRequestLocale("en");
  const article = getArticle((await params).slug, "en");
  if (!article) notFound();
  return <BlogArticlePage article={article} />;
}
