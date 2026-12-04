"use client";

import { usePathname } from "next/navigation";

import { isBlogPath } from "./header-data";
import { NavLink } from "./nav-link";

/**
 * «Блог» in the header top bar: the same muted text as the email, underlined on hover / focus;
 * white and semibold on the blog and its articles, `aria-current` only on the blog page itself.
 */
export function BlogNavLink({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  const onBlog = isBlogPath(pathname);

  return (
    <NavLink
      href={href}
      aria-current={pathname === href ? "page" : undefined}
      className={`rounded-sm whitespace-nowrap underline-offset-4 transition-colors duration-150 ease-tech hover:text-white hover:underline focus-visible:text-white focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${onBlog ? "font-semibold text-white" : ""}`}
    >
      {label}
    </NavLink>
  );
}
