import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BlogPage, blogMetadata } from "@/components/pages/blog-page";
import { blogHasEnglish } from "@/content/blog-index";
import { setRequestLocale } from "@/i18n/server";

/** /en/blog/ exists once one article has an English file ({slug}.en.md). */
export function generateMetadata(): Metadata {
  return blogHasEnglish ? blogMetadata("en") : {};
}

export default function EnglishBlogRoute() {
  setRequestLocale("en");
  if (!blogHasEnglish) notFound();
  return <BlogPage locale="en" />;
}
