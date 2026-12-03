"use client";

import { useEffect } from "react";

// Records what the prospect does on their private page, for the project card in
// the builder panel: the open, each section they reach, how far they scroll,
// every button/link/question they click, taps inside the phone (their own site
// reports them via postMessage) and time actually spent looking.
type Ev = { kind: string; label: string; value?: number; t?: number; ago?: number };

export function PitchTracker({ token, siteUrl }: { token: string; siteUrl: string }) {
  useEffect(() => {
    const session = Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
    sessionStorage.setItem("sv-pitch-session", session);
    let queue: Ev[] = [];
    let active = 0; // seconds with the tab visible
    let lastTime = 0;
    const push = (e: Ev) => queue.push({ ...e, t: Date.now(), label: e.label.replace(/\s+/g, " ").replace(/\+$/, "").trim().slice(0, 120) });

    const flush = (beacon = false) => {
      if (active !== lastTime) {
        queue.push({ kind: "time", label: "seconds", value: active, t: Date.now() });
        lastTime = active;
      }
      if (!queue.length) return;
      const now = Date.now();
      // "ago" lets the panel store each event at the moment it happened.
      const body = JSON.stringify({ token, session, events: queue.map(({ t, ...e }) => ({ ...e, ago: now - (t ?? now) })) });
      queue = [];
      if (beacon && navigator.sendBeacon) navigator.sendBeacon("/api/pitch-track", new Blob([body], { type: "application/json" }));
      else fetch("/api/pitch-track", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
    };

    const mobile = matchMedia("(max-width: 640px)").matches;
    push({ kind: "open", label: `${mobile ? "Phone" : "Computer"}${document.referrer ? ` · from ${new URL(document.referrer).hostname}` : ""}` });

    // Sections reached
    const seen = new Set<string>();
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          const name = (en.target as HTMLElement).dataset.trackSection!;
          if (en.isIntersecting && !seen.has(name)) {
            seen.add(name);
            push({ kind: "section", label: name });
          }
        }),
      { threshold: 0.35 },
    );
    document.querySelectorAll<HTMLElement>("[data-track-section]").forEach((el) => io.observe(el));

    // Scroll depth, in 25% steps
    let maxStep = 0;
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      const pct = h > 0 ? Math.round((scrollY / h) * 100) : 100;
      const step = Math.min(100, Math.floor(pct / 25) * 25);
      if (step > maxStep) {
        maxStep = step;
        push({ kind: "scroll", label: `${step}%`, value: step });
      }
    };
    addEventListener("scroll", onScroll, { passive: true });

    // Clicks on the page
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>("a,button,summary,[data-track]");
      if (!el || el.hasAttribute("data-notrack")) return; // the yes button logs itself, server-side
      push({ kind: "click", label: el.dataset.track || el.textContent || el.getAttribute("aria-label") || el.tagName });
    };
    document.addEventListener("click", onClick, true);

    // Inside the phone: their site tells us (EmbedMode)
    let origin = "";
    try {
      origin = new URL(siteUrl).origin;
    } catch {}
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== origin) return;
      const d = e.data || {};
      if (d.type === "sv-autoplay-stopped") push({ kind: "phone", label: "Took over the phone" });
      if (d.type === "sv-click" && d.label) push({ kind: "phone", label: `Tapped "${d.label}"` });
      if (d.type === "sv-nav" && d.path) push({ kind: "phone", label: `Opened ${d.path}` });
    };
    addEventListener("message", onMsg);

    const tick = setInterval(() => {
      if (document.visibilityState === "visible") active++;
    }, 1000);
    const sender = setInterval(() => flush(), 8000);
    const onHide = () => document.visibilityState === "hidden" && flush(true);
    document.addEventListener("visibilitychange", onHide);
    addEventListener("pagehide", () => flush(true));
    setTimeout(() => flush(), 1500);

    return () => {
      io.disconnect();
      removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick, true);
      removeEventListener("message", onMsg);
      document.removeEventListener("visibilitychange", onHide);
      clearInterval(tick);
      clearInterval(sender);
      flush(true);
    };
  }, [token, siteUrl]);
  return null;
}
