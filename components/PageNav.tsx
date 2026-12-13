"use client";

import { useEffect, useState } from "react";
import { track } from "@/lib/track-client";

// Home page wayfinding (2026-12-13): a thin progress bar so visitors can see how
// much page is left, and a 4-link "On this page" row under the hero so an owner
// who came for one thing (price, real sites) can jump straight to it. Chip taps
// are tracked (page_nav_clicked, sectionId = target) to learn what people look for.

export function ScrollProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - innerHeight;
        setP(max > 0 ? Math.min(1, scrollY / max) : 0);
      });
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]">
      <div className="h-full origin-left bg-amber" style={{ transform: `scaleX(${p})` }} />
    </div>
  );
}

const LINKS = [
  { id: "designs", label: "Real sites" },
  { id: "steps", label: "How it works" },
  { id: "plans", label: "What it costs" },
  { id: "faq", label: "FAQ" },
] as const;

export function OnThisPage() {
  const go = (id: string) => {
    track("page_nav_clicked", { sectionId: id });
    const el = document.getElementById(id);
    if (!el) return;
    const y = el.getBoundingClientRect().top + scrollY - 72;
    scrollTo({ top: y, behavior: "smooth" });
  };
  return (
    <nav aria-label="On this page" className="bg-bg px-4 pb-10 sm:px-10">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-2">
        <span className="mr-1 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-soft">On this page</span>
        {LINKS.map((l) => (
          <a
            key={l.id}
            href={`#${l.id}`}
            onClick={(e) => {
              e.preventDefault();
              go(l.id);
            }}
            className="rounded-full border border-line bg-paper px-3.5 py-1.5 text-sm font-medium text-ink transition-colors hover:border-ink"
          >
            {l.label}
          </a>
        ))}
      </div>
    </nav>
  );
}
