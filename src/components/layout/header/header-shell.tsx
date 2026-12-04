"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { gutter } from "@/components/layout/container";

import { isBlogPath } from "./header-data";

const scrollThreshold = 8;

type HeaderShellProps = {
  topBar: ReactNode;
  mainBar: ReactNode;
};

export function HeaderShell({ topBar, mainBar }: HeaderShellProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  // Pages without a dark hero (the blog): the dark background is there from the start,
  // as a rounded panel at the top; scrolled, the header behaves as everywhere else.
  const solid = isBlogPath(usePathname());

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > scrollThreshold);

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      // At the top of the page the header sits inside the hero panel (same gap
      // as Panel); once scrolled it becomes a full-width bar.
      className={`group/header fixed z-30 isolate transition-all duration-300 ease-tech ${isScrolled ? "inset-x-0 top-0 lg:-translate-y-11" : `${gutter.inset} top-panel-sm`}`}
    >
      <div
        aria-hidden
        className={`absolute inset-0 -z-10 bg-ink-glow transition-opacity duration-300 ${isScrolled ? "opacity-100" : solid ? "rounded-panel-sm opacity-100 sm:rounded-panel" : "rounded-t-panel-sm opacity-0 sm:rounded-t-panel"}`}
      />
      <div
        className={`transition-opacity duration-300 ${isScrolled ? "lg:opacity-0" : ""}`}
        inert={isScrolled ? true : undefined}
      >
        {topBar}
      </div>
      {/* z-0: its own stacking context (logo, burger overlay, mega menus stay ordered inside), so the top bar's «Регіони» panel opens above it. */}
      <div className="relative z-0">{mainBar}</div>
    </header>
  );
}
