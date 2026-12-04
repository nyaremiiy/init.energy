import type { Metadata } from "next";

import { BlogPage, blogMetadata } from "@/components/pages/blog-page";
import { setRequestLocale } from "@/i18n/server";

export function generateMetadata(): Metadata {
  return blogMetadata("uk");
}

export default function BlogRoute() {
  setRequestLocale("uk");
  return <BlogPage locale="uk" />;
}
