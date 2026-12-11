import { readdirSync } from "node:fs";
import path from "node:path";

import type { NextConfig } from "next";

/**
 * Blog articles present in src/content/blog/ ({slug}.md, optional {slug}.en.md). Inlined as BLOG_INDEX
 * (content/blog-index.ts), so routes, the proxy, the sitemap and the header know every article without code changes.
 * `next dev` reads the list once, at start; src/proxy.ts lets blog URLs through in dev, so a new article still opens.
 */
function blogIndex(): { slug: string; en: boolean }[] {
  const files = readdirSync(path.join(process.cwd(), "src/content/blog")).filter((file) => file.endsWith(".md"));
  return files
    .filter((file) => !file.endsWith(".en.md"))
    .map((file) => file.slice(0, -".md".length))
    .toSorted()
    .map((slug) => ({ slug, en: files.includes(`${slug}.en.md`) }));
}

const nextConfig: NextConfig = {
  // Match init.energy URLs (/cec/, /svit-600/ ...) to preserve indexed pages.
  trailingSlash: true,
  // No «x-powered-by: Next.js» header.
  poweredByHeader: false,
  env: { BLOG_INDEX: JSON.stringify(blogIndex()) },
  allowedDevOrigins: ['192.168.0.24'],
  images: {
    // AVIF first: sharper than WebP at the same size.
    formats: ["image/avif", "image/webp"],
    // 75 — default; 90 — large full-width photos where detail matters.
    qualities: [75, 90],
  },
  // Basic security headers (also counted by Lighthouse / Search Console).
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          // Same rule in the current standard; a CSP with only frame-ancestors does not restrict scripts or styles.
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
          // Isolates the window from pages that open it (XS-leaks); popups the site opens keep working.
          { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        // Photos in public/images have no content hash in the name: 7 days fresh, then up to
        // 7 more days served from cache while the browser revalidates in the background.
        // A replaced photo reaches returning visitors within a week at most.
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=604800" }],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/ses/", destination: "/cec/", permanent: true },
      // Old site (WooCommerce) URLs still in Google's index (site:init.energy, 2026-12-11): 301 to the new pages
      // instead of 404, so their links and ranking carry over. Specific products first, then the rest of the shop.
      { source: "/product/svit-home/", destination: "/svit-home/", permanent: true },
      { source: "/product/svit-plus/", destination: "/svit-plus-5000/", permanent: true },
      { source: "/product/svit-plus-5000/", destination: "/svit-plus-5000/", permanent: true },
      { source: "/product/svit-plus-16000/", destination: "/svit-plus-16000/", permanent: true },
      { source: "/product/svit-600/", destination: "/svit-600/", permanent: true },
      { source: "/en/product/svit-home/", destination: "/en/svit-home/", permanent: true },
      { source: "/en/product/svit-plus/", destination: "/en/svit-plus-5000/", permanent: true },
      { source: "/en/product/svit-600/", destination: "/en/svit-600/", permanent: true },
      // SVIT PLUS 1300 is not on the new site: the storage section of the home page.
      { source: "/en/svit-plus-1300-2/", destination: "/en/#products", permanent: true },
      { source: "/svit-plus-1300/", destination: "/#products", permanent: true },
      { source: "/product/:slug/", destination: "/#products", permanent: true },
      { source: "/en/product/:slug/", destination: "/en/#products", permanent: true },
      { source: "/product-category/:path*/", destination: "/#products", permanent: true },
      { source: "/en/product-category/:path*/", destination: "/en/#products", permanent: true },
      { source: "/shop/", destination: "/#products", permanent: true },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
