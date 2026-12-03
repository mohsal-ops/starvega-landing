"use client";

import { useEffect, useRef, useState } from "react";

// Their REAL site, live, inside an iPhone 14-sized screen (390x844 CSS px,
// scaled to fit). It plays like a video: the client site's EmbedMode scrolls
// itself when we send "sv-autoplay", and stops the moment they touch it, at
// which point it's simply their site to tap around and order from.
type Mode = "loading" | "playing" | "yours";
const BAR = 50; // iPhone status-bar height, in the site's 390px CSS pixels

export function PitchPhone({ siteUrl, name }: { siteUrl: string; name: string }) {
  const screen = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [scale, setScale] = useState(0.76);
  const [mode, setMode] = useState<Mode>("loading");
  const origin = (() => {
    try {
      return new URL(siteUrl).origin;
    } catch {
      return "*";
    }
  })();

  useEffect(() => {
    const el = screen.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / 390));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== origin) return;
      if (e.data?.type === "sv-embed-ready") {
        frame.current?.contentWindow?.postMessage({ type: "sv-autoplay" }, origin);
        setMode((m) => (m === "yours" ? m : "playing"));
      }
      if (e.data?.type === "sv-autoplay-stopped") setMode("yours");
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [origin]);

  // Older sites without embed mode never say "ready": just hand it over.
  const onLoad = () => setTimeout(() => setMode((m) => (m === "loading" ? "yours" : m)), 4000);

  return (
    // Fits a laptop screen: never taller than the window.
    <div className="relative mx-auto" style={{ width: "min(330px, 82vw, calc((100svh - 150px) * 0.44))" }}>
      {/* glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-16 -z-10 rounded-full opacity-60 blur-3xl"
        style={{ background: "var(--gradient-sphere)" }}
      />
      {/* side buttons */}
      <span aria-hidden className="absolute -left-[3px] top-[120px] h-8 w-[3px] rounded-l bg-[#2a2a2a]" />
      <span aria-hidden className="absolute -left-[3px] top-[170px] h-14 w-[3px] rounded-l bg-[#2a2a2a]" />
      <span aria-hidden className="absolute -left-[3px] top-[235px] h-14 w-[3px] rounded-l bg-[#2a2a2a]" />
      <span aria-hidden className="absolute -right-[3px] top-[190px] h-20 w-[3px] rounded-r bg-[#2a2a2a]" />

      <div className="rounded-[3.2rem] bg-gradient-to-b from-[#3a3a3c] via-[#1c1c1e] to-[#2c2c2e] p-[3px] shadow-[0_40px_80px_-20px_rgba(29,29,29,0.45)]">
        <div className="rounded-[3.05rem] bg-black p-[10px]">
          <div ref={screen} className="relative aspect-[390/844] overflow-hidden rounded-[2.5rem] bg-white">
            <iframe
              ref={frame}
              src={siteUrl}
              title={`${name} website`}
              onLoad={onLoad}
              className="absolute left-0 origin-top-left border-0"
              style={{ top: BAR * scale, width: 390, height: 844 - BAR, transform: `scale(${scale})` }}
            />
            {/* status bar (the iPhone safe area) + dynamic island */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between bg-white px-[9%] text-[12px] font-semibold text-ink"
              style={{ height: BAR * scale }}
            >
              <span>9:41</span>
              <span className="flex items-center gap-1">
                <svg width="16" height="10" viewBox="0 0 17 11" fill="currentColor"><rect x="0" y="6" width="3" height="5" rx="1" /><rect x="4.5" y="4" width="3" height="7" rx="1" /><rect x="9" y="2" width="3" height="9" rx="1" /><rect x="13.5" y="0" width="3" height="11" rx="1" /></svg>
                <svg width="22" height="11" viewBox="0 0 25 12" fill="none"><rect x="0.5" y="0.5" width="21" height="11" rx="3" stroke="currentColor" opacity="0.4" /><rect x="2" y="2" width="16" height="8" rx="1.6" fill="currentColor" /><rect x="23" y="4" width="1.5" height="4" rx="0.7" fill="currentColor" opacity="0.4" /></svg>
              </span>
            </div>
            <div aria-hidden className="pointer-events-none absolute left-1/2 top-[10px] z-10 h-[26px] w-[92px] -translate-x-1/2 rounded-full bg-black" />
            {mode === "loading" && (
              <div className="absolute inset-0 grid place-items-center bg-white">
                <span className="h-7 w-7 animate-spin rounded-full border-2 border-line border-t-ink" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* status under the phone */}
      <div className="mt-6 flex flex-col items-center gap-2 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-bg/80 px-3.5 py-1.5 text-[13px] font-medium text-ink backdrop-blur">
          {mode === "yours" ? (
            <>
              <span className="h-2 w-2 rounded-full bg-gain" /> It&apos;s live. Tap around, try an order.
            </>
          ) : (
            <>
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-loss opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-loss" />
              </span>
              Playing your site. Touch it to take over.
            </>
          )}
        </span>
        <a href={siteUrl} target="_blank" rel="noreferrer" className="text-[13px] text-ink-soft underline-offset-4 hover:text-ink hover:underline">
          Open it full screen ↗
        </a>
      </div>
    </div>
  );
}
