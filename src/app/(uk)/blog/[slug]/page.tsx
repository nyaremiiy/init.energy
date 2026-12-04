import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BlogArticlePage, blogArticleMetadata } from "@/components/pages/blog-article-page";
import { setRequestLocale } from "@/i18n/server";
import { getArticle, getArticles } from "@/lib/blog/articles";

/** One page per src/content/blog/{slug}.md; any other slug is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return getArticles("uk").map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const article = getArticle((await params).slug, "uk");
  return article ? blogArticleMetadata(article) : {};
}

export default async function BlogArticleRoute({ params }: PageProps<"/blog/[slug]">) {
  setRequestLocale("uk");
  const article = getArticle((await params).slug, "uk");
  if (!article) notFound();
  return <BlogArticlePage article={article} />;
}
