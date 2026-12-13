"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { DEMO_QR } from "@/components/demoQr";

// SECTION - THE LOOP (offer v3). An animated, self-playing story of how one
// delivery-app customer becomes a regular who orders straight from you:
// app order -> card in the bag -> scan -> order on your site -> joins the club
// -> a text on a slow night -> back again. Tabs let them jump to any beat.
// Pure HTML/CSS drawings (no images), plays only while on screen, and holds
// still for people who prefer reduced motion.

const BEATS = [
  { k: "app", n: "1", t: "They find you on an app", d: "A new customer orders from you on DoorDash or Uber Eats. Good: the app did its job." },
  { k: "bag", n: "2", t: "Your card is in the bag", d: "\"Loved it? Next time, order straight from us.\" A QR code and a small thank-you, like a free drink." },
  { k: "scan", n: "3", t: "Next time, they scan", d: "The QR opens your own site. Your menu, your photos, your prices." },
  { k: "order", n: "4", t: "They order from you", d: "Pickup or delivery. The money goes to your account. No app cut." },
  { k: "club", n: "5", t: "They join your text club", d: "One tap at checkout. Now you have their number, not the app." },
  { k: "text", n: "6", t: "Slow Tuesday? We text them", d: "\"Tuesday only: free fries with any order.\" They order again. That's a regular." },
] as const;

const MS = 3400;

function Phone({ children, tint = "#fff" }: { children: React.ReactNode; tint?: string }) {
  return (
    <div className="relative mx-auto h-[380px] w-[200px] rounded-[38px] border-[7px] border-[#111] bg-[#111] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)] sm:h-[420px] sm:w-[220px]">
      <div className="absolute left-1/2 top-2 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-black" />
      <div className="relative h-full w-full overflow-hidden rounded-[30px]" style={{ background: tint }}>
        {children}
      </div>
    </div>
  );
}

/** A real, scannable QR (components/demoQr.ts), drawn as SVG. */
function QR({ size }: { size: number }) {
  const n = DEMO_QR.length;
  return (
    <svg width={size} height={size} viewBox={`-2 -2 ${n + 4} ${n + 4}`} shapeRendering="crispEdges" aria-hidden className="shrink-0">
      <rect x={-2} y={-2} width={n + 4} height={n + 4} fill="#fff" />
      {DEMO_QR.flatMap((row, y) => [...row].map((v, x) => (v === "1" ? <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill="#141414" /> : null)))}
    </svg>
  );
}

/** The bag card, same layout as the printed 4x6 card from Mockup Studio. */
function BagCard({ compact = false }: { compact?: boolean }) {
  const f = compact ? 0.76 : 1;
  const px = (n: number) => `${Math.round(n * f * 10) / 10}px`;
  return (
    <div className="overflow-hidden rounded-[10px] bg-[#fffdf9] shadow-[0_16px_30px_-10px_rgba(0,0,0,0.55)] ring-1 ring-black/5" style={{ width: px(156) }}>
      <div className="relative bg-[url('/demo/bowl-chicken.jpg')] bg-cover bg-center" style={{ height: px(62) }}>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/45" />
        <span className="absolute left-1/2 grid -translate-x-1/2 place-items-center rounded-full bg-white p-[3px] shadow" style={{ width: px(30), height: px(30), bottom: px(-14) }}>
          <span className="grid h-full w-full place-items-center rounded-full bg-[#b5462e] font-black text-white" style={{ fontSize: px(8) }}>YR</span>
        </span>
      </div>
      <div className="text-center" style={{ padding: `${px(18)} ${px(9)} ${px(9)}` }}>
        <p className="font-semibold uppercase tracking-[0.18em] text-[#8a3a26]" style={{ fontSize: px(6) }}>Your Restaurant</p>
        <p className="mt-0.5 font-extrabold leading-tight text-stone-900" style={{ fontSize: px(11.5) }}>Loved it? Next time, order straight from us.</p>
        <p className="mx-auto mt-1.5 w-fit rounded-full bg-[#b5462e] font-bold text-white" style={{ fontSize: px(7.5), padding: `${px(2)} ${px(8)}` }}>Free drink on your next order</p>
        <div className="mt-2 flex items-center rounded-md border border-[#ead2c8] text-left" style={{ gap: px(6), padding: px(4) }}>
          <QR size={Math.round(54 * f)} />
          <div className="leading-tight">
            <p className="font-extrabold text-stone-900" style={{ fontSize: px(9.5) }}>Scan to order</p>
            <p className="text-stone-500" style={{ fontSize: px(6.5) }}>and join our text club</p>
            <p className="mt-0.5 font-mono font-bold text-[#8a3a26]" style={{ fontSize: px(7) }}>Code DIRECT</p>
          </div>
        </div>
      </div>
      <div className="bg-[#2a1712] text-center text-white/90" style={{ fontSize: px(6), padding: `${px(4)} 0` }}>Pickup &amp; delivery · yourrestaurant.com</div>
    </div>
  );
}

/** A kraft paper takeout bag: back panel, the card slot, a front panel with side gussets and a cut top. */
function KraftBag({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute bottom-4 left-1/2 h-[270px] w-[230px] -translate-x-1/2">
      {/* back panel */}
      <div className="absolute inset-x-[6px] top-0 h-full rounded-[4px] bg-[linear-gradient(180deg,#b88a5a,#a77a4c)]" />
      {children}
      {/* front panel */}
      <div
        className="absolute inset-x-0 bottom-0 top-[26px] rounded-b-[6px] bg-[linear-gradient(90deg,#b58553_0%,#d3a774_9%,#dcb382_50%,#d0a26e_91%,#a97847_100%)] shadow-[inset_0_-18px_30px_rgba(80,45,10,0.25)]"
        style={{ clipPath: "polygon(0 6px,4% 0,8% 6px,12% 0,16% 6px,20% 0,24% 6px,28% 0,32% 6px,36% 0,40% 6px,44% 0,48% 6px,52% 0,56% 6px,60% 0,64% 6px,68% 0,72% 6px,76% 0,80% 6px,84% 0,88% 6px,92% 0,96% 6px,100% 0,100% 100%,0 100%)" }}
      >
        <div className="absolute inset-0 opacity-25 [background:repeating-linear-gradient(0deg,transparent_0_3px,rgba(90,55,20,0.18)_3px_4px)]" />
        <div className="absolute inset-y-0 left-[9%] w-px bg-black/10" />
        <div className="absolute inset-y-0 right-[9%] w-px bg-black/10" />
        <div className="absolute inset-x-0 bottom-[22%] h-px bg-black/10" />
        <div className="absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#6b3f1d]/45 px-4 py-2 text-center text-[#6b3f1d]/55">
          <p className="text-[9px] font-bold uppercase tracking-[0.3em]">Your</p>
          <p className="text-[13px] font-black uppercase tracking-[0.15em]">Restaurant</p>
        </div>
      </div>
    </div>
  );
}

const pop = { initial: { opacity: 0, y: 18, scale: 0.96 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y: -12, scale: 0.98 } };

function Scene({ k }: { k: (typeof BEATS)[number]["k"] }) {
  if (k === "app")
    return (
      <Phone tint="#fff5f2">
        <div className="px-4 pt-10">
          <div className="h-3 w-24 rounded bg-[#ff5a3c]/80" />
          <p className="mt-4 text-[11px] font-semibold text-stone-500">DELIVERY APP</p>
          <div className="mt-2 rounded-2xl bg-white p-3 shadow-sm">
            <div className="h-20 rounded-xl bg-gradient-to-br from-amber-200 to-orange-300" />
            <p className="mt-2 text-sm font-semibold text-stone-800">Your Restaurant</p>
            <p className="text-[11px] text-stone-500">4.8 ★ · 25 min</p>
          </div>
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.6 }} className="mt-4 rounded-full bg-[#ff5a3c] py-2.5 text-center text-sm font-semibold text-white">
            Order placed ✓
          </motion.div>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }} className="mt-3 text-center text-[11px] text-stone-500">
            First time. The app found them for you.
          </motion.p>
        </div>
      </Phone>
    );
  if (k === "bag")
    return (
      <div className="relative mx-auto h-[420px] w-[300px]">
        {/* soft table shadow */}
        <div className="absolute bottom-1 left-1/2 h-6 w-[250px] -translate-x-1/2 rounded-[50%] bg-black/25 blur-md" />
        <KraftBag>
          {/* the card slides into the bag: its lower half hides behind the front panel */}
          <motion.div
            initial={{ y: -150, rotate: -16, opacity: 0 }}
            animate={{ y: 0, rotate: -5, opacity: 1 }}
            transition={{ type: "spring", stiffness: 80, damping: 14, delay: 0.25 }}
            className="absolute left-1/2 top-[-168px] -ml-[78px]"
          >
            <BagCard />
          </motion.div>
        </KraftBag>
        <motion.span
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1.3 }}
          className="absolute -right-3 bottom-24 rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-stone-700 shadow-md"
        >
          In every delivery bag
        </motion.span>
      </div>
    );
  if (k === "scan")
    return (
      <Phone tint="#000">
        <div className="relative h-full w-full">
          {/* camera view: the card lying on a wooden table */}
          <div className="absolute inset-0 bg-[linear-gradient(115deg,#6b4a2f_0%,#8a6240_35%,#5e3f27_60%,#7a5636_100%)]" />
          <div className="absolute inset-0 opacity-30 [background:repeating-linear-gradient(100deg,transparent_0_9px,rgba(0,0,0,0.18)_9px_10px,transparent_10px_23px)]" />
          <motion.div
            initial={{ scale: 1.3, rotate: -14 }}
            animate={{ scale: 1.08, rotate: -8 }}
            transition={{ duration: 1.6, ease: "easeOut" }}
            className="absolute left-1/2 top-[42%] -ml-[59px] -mt-[90px]"
          >
            <BagCard compact />
          </motion.div>
          {/* iPhone camera chrome */}
          <div className="absolute inset-x-0 top-0 flex justify-center pt-9">
            <span className="rounded-full bg-black/45 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-[#ffd60a]">QR CODE</span>
          </div>
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 1.3, type: "spring", stiffness: 160, damping: 16 }}
            className="absolute inset-x-3 bottom-[72px] flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#ffd60a] px-2.5 py-1.5 text-[11px] font-semibold text-black shadow-lg"
          >
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-black text-[10px] text-[#ffd60a]">↗</span>
            yourrestaurant.com
          </motion.div>
          <div className="absolute bottom-3 left-1/2 h-11 w-11 -translate-x-1/2 rounded-full border-[3px] border-white/90 p-0.5">
            <div className="h-full w-full rounded-full bg-white" />
          </div>
        </div>
      </Phone>
    );
  if (k === "order")
    return (
      <Phone>
        <div className="px-4 pt-10">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-ink text-[10px] font-bold text-white">YR</span>
            <span className="text-sm font-semibold">Your Restaurant</span>
          </div>
          <div className="mt-4 space-y-2">
            {[["Chicken shawarma plate", "$14.99"], ["Garlic fries", "$4.50"], ["Mango lassi", "Free 🎁"]].map(([a, b], i) => (
              <motion.div key={a} initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 + i * 0.25 }} className="flex justify-between rounded-xl bg-stone-50 px-3 py-2 text-[12px]">
                <span>{a}</span>
                <span className="font-semibold">{b}</span>
              </motion.div>
            ))}
          </div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }} className="mt-4 rounded-xl border border-dashed border-gain p-2.5 text-center text-[12px]">
            <span className="text-stone-500">App fee on this order: </span>
            <span className="font-bold text-gain">$0</span>
          </motion.div>
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 1.6 }} className="mt-3 rounded-full bg-ink py-2.5 text-center text-sm font-semibold text-white">
            Pay $19.49
          </motion.div>
        </div>
      </Phone>
    );
  if (k === "club")
    return (
      <Phone>
        <div className="px-4 pt-14 text-center">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 12 }} className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gain text-3xl text-white">
            ✓
          </motion.div>
          <p className="mt-4 text-lg font-semibold">Order received!</p>
          <p className="text-[12px] text-stone-500">Ready in 20 minutes</p>
          <motion.label initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.7 }} className="mt-6 flex items-center gap-2 rounded-2xl bg-amber/15 p-3 text-left text-[12px]">
            <motion.span initial={{ backgroundColor: "#ffffff" }} animate={{ backgroundColor: "#1f9d55" }} transition={{ delay: 1.4 }} className="grid h-5 w-5 shrink-0 place-items-center rounded border border-stone-300 text-[11px] text-white">
              ✓
            </motion.span>
            Text me deals from Your Restaurant
          </motion.label>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.9 }} className="mt-3 text-[11px] font-semibold text-gain">
            +1 to your text club
          </motion.p>
        </div>
      </Phone>
    );
  return (
    <Phone tint="#f2f2f7">
      <div className="px-3 pt-10">
        <p className="text-center text-[11px] text-stone-500">Tuesday 4:12 PM</p>
        <motion.div initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3 }} className="mt-3 w-[85%] rounded-2xl rounded-tl-sm bg-white p-3 text-[12px] shadow-sm">
          <span className="font-semibold">Your Restaurant:</span> Tuesday only 🍟 Free fries with any order tonight. Tap to order: yourrestaurant.com
        </motion.div>
        <motion.div initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 1.2 }} className="ml-auto mt-3 w-fit rounded-2xl rounded-tr-sm bg-[#0a84ff] px-3 py-2 text-[12px] text-white">
          omw 😋
        </motion.div>
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 1.9 }} className="mt-6 rounded-2xl bg-ink p-3 text-center text-white">
          <p className="text-[11px] text-white/60">Your dashboard</p>
          <p className="text-lg font-semibold">+1 order · from a regular</p>
        </motion.div>
      </div>
    </Phone>
  );
}

/** Phone: one card that fits the screen, like an Instagram story. Progress
 *  bars on top, the scene in the middle (scaled to the space), the step's
 *  words right under it. Tap right/left or swipe to move, press and hold to
 *  pause. Nothing to scroll back and forth for. */
function StoryCard({ i, setI, playing, setHeld, size = "h-[min(640px,calc(100svh-170px))] min-h-[470px]" }: { i: number; setI: (n: number) => void; playing: boolean; setHeld: (v: boolean) => void; size?: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.8);
  const start = useRef<{ x: number; y: number; t: number } | null>(null);
  const b = BEATS[i];

  // Fit the drawing (about 310x440) into whatever space the card gives it.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const fit = () => setScale(Math.max(0.5, Math.min(1, el.clientHeight / 440, el.clientWidth / 310)));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const go = (d: number) => setI((i + d + BEATS.length) % BEATS.length);

  return (
    <div
      data-no-sticky
      className={`relative flex ${size} select-none flex-col overflow-hidden rounded-[28px] bg-white shadow-[0_24px_60px_-30px_rgba(0,0,0,0.45)] ring-1 ring-black/5`}
      onPointerDown={(e) => {
        start.current = { x: e.clientX, y: e.clientY, t: Date.now() };
        setHeld(true);
      }}
      onPointerUp={(e) => {
        setHeld(false);
        const s = start.current;
        start.current = null;
        if (!s) return;
        const dx = e.clientX - s.x;
        const dy = e.clientY - s.y;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) return go(dx < 0 ? 1 : -1); // swipe
        if (Date.now() - s.t > 350 || Math.abs(dy) > 12) return; // a hold or a scroll, not a tap
        const r = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
        go(e.clientX - r.left < r.width * 0.33 ? -1 : 1); // tap: left third = back
      }}
      onPointerCancel={() => {
        setHeld(false);
        start.current = null;
      }}
      style={{ touchAction: "pan-y" }}
    >
      {/* story progress */}
      <div className="flex gap-1 px-4 pt-4">
        {BEATS.map((x, n) => (
          <span key={x.k} className="h-[3px] flex-1 overflow-hidden rounded-full bg-black/10">
            {n < i && <span className="block h-full w-full bg-ink" />}
            {n === i && (
              <motion.span
                key={`p-${i}-${playing}`}
                className="block h-full bg-ink"
                initial={{ width: playing ? "0%" : "100%" }}
                animate={{ width: "100%" }}
                transition={{ duration: playing ? MS / 1000 : 0, ease: "linear" }}
              />
            )}
          </span>
        ))}
      </div>
      <div className="flex items-center justify-between px-4 pt-2 text-[11px] font-medium text-ink-soft">
        <span>Step {b.n} of {BEATS.length}</span>
        <span>{playing ? "Tap to skip · hold to pause" : "Paused"}</span>
      </div>

      {/* the scene, scaled to fit */}
      <div ref={stage} className="relative min-h-0 flex-1">
        <div aria-hidden className="absolute left-1/2 top-1/2 h-[260px] w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[conic-gradient(from_90deg,#e8833a33,#3ddc8433,#e8833a33)] blur-2xl" />
        <div className="absolute left-1/2 top-1/2 h-[440px] w-[310px]" style={{ transform: `translate(-50%, -50%) scale(${scale})` }}>
          <AnimatePresence mode="wait">
            <motion.div key={b.k} {...pop} transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }} className="grid h-full w-full place-items-center">
              <Scene k={b.k} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* the words for THIS step, right under its picture */}
      <div className="border-t border-line/70 bg-[#fffdf9] px-5 pb-5 pt-4">
        <AnimatePresence mode="wait">
          <motion.div key={b.k} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
            <p className="text-[19px] font-semibold leading-snug text-ink">{b.t}</p>
            <p className="mt-1 min-h-[3em] text-[15px] leading-relaxed text-ink-soft">{b.d}</p>
          </motion.div>
        </AnimatePresence>
        <div className="mt-3 flex items-center justify-between">
          <button type="button" aria-label="Previous step" onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()} onClick={() => go(-1)} className="grid h-10 w-10 place-items-center rounded-full border border-line text-lg text-ink">‹</button>
          <div className="flex gap-1.5">
            {BEATS.map((x, n) => (
              <span key={x.k} className={`h-1.5 rounded-full transition-all ${n === i ? "w-5 bg-ink" : "w-1.5 bg-black/15"}`} />
            ))}
          </div>
          <button type="button" aria-label="Next step" onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()} onClick={() => go(1)} className="grid h-10 w-10 place-items-center rounded-full bg-ink text-lg text-white">›</button>
        </div>
      </div>
    </div>
  );
}

export default function RegularsLoop() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.5 });
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false); // desktop: mouse over the list
  const [held, setHeld] = useState(false); // phone: finger held on the card
  const playing = inView && !paused && !held && !reduce;

  // Start at step 1 each time the section comes into view, so nobody lands in
  // the middle of the story.
  const wasInView = useRef(false);
  useEffect(() => {
    if (inView && !wasInView.current) setI(0);
    wasInView.current = inView;
  }, [inView]);

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => setI((x) => (x + 1) % BEATS.length), MS);
    return () => clearTimeout(t);
  }, [i, playing]);

  const b = BEATS[i];
  return (
    <section id="loop" className="relative overflow-hidden bg-[#fbf7f1] px-4 py-14 sm:px-10 sm:py-28">
      <div aria-hidden className="pointer-events-none absolute -left-40 top-20 h-[420px] w-[420px] rounded-full bg-amber/20 blur-3xl" />
      <div ref={ref} className="relative mx-auto w-full max-w-6xl">
        {/* PHONE: compact title + one-screen story card */}
        <div className="lg:hidden">
          <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-amber-deep">How it works, in 30 seconds</p>
          <h2 className="mb-5 text-[clamp(1.6rem,7vw,2.2rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-ink">
            The apps bring them <span className="text-loss">once</span>. We bring them <span className="text-gain">back</span>.
          </h2>
          <StoryCard i={i} setI={setI} playing={playing} setHeld={setHeld} />
        </div>

        {/* DESKTOP: list on the left, the scene on the right, both always visible */}
        <div className="hidden items-center gap-12 lg:grid lg:grid-cols-[1fr_1fr]">
          <div>
            <p data-reveal className="mb-5 font-mono text-xs uppercase tracking-[0.2em] text-amber-deep">How it works, in 30 seconds</p>
            <h2 data-reveal className="text-[clamp(2rem,5.5vw,3.4rem)] font-semibold leading-[1.04] tracking-[-0.02em] text-ink">
              The apps bring them <span className="text-loss">once</span>. We bring them <span className="text-gain">back</span>, to you.
            </h2>
            <ol className="mt-10 space-y-2" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
              {BEATS.map((x, n) => (
                <li key={x.k}>
                  <button
                    type="button"
                    onClick={() => setI(n)}
                    className={`group flex w-full items-start gap-4 rounded-2xl p-3 text-left transition-colors ${n === i ? "bg-white shadow-[0_10px_30px_-18px_rgba(0,0,0,0.35)]" : "hover:bg-white/60"}`}
                  >
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold transition-colors ${n === i ? "bg-ink text-white" : n < i ? "bg-gain text-white" : "bg-white text-ink-soft"}`}>
                      {n < i ? "✓" : x.n}
                    </span>
                    <span className="min-w-0">
                      <span className={`block text-[17px] font-semibold ${n === i ? "text-ink" : "text-ink-soft"}`}>{x.t}</span>
                      <AnimatePresence initial={false}>
                        {n === i && (
                          <motion.span initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="block overflow-hidden text-[15px] leading-relaxed text-ink-soft">
                            {x.d}
                          </motion.span>
                        )}
                      </AnimatePresence>
                      {n === i && playing && (
                        <motion.span key={`bar-${i}`} className="mt-2 block h-0.5 rounded-full bg-amber" initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: MS / 1000, ease: "linear" }} />
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>

          <div className="relative grid min-h-[500px] place-items-center pb-12">
            <div aria-hidden className="absolute h-[360px] w-[360px] rounded-full bg-[conic-gradient(from_90deg,#e8833a33,#3ddc8433,#e8833a33)] blur-2xl" />
            <AnimatePresence mode="wait">
              <motion.div key={b.k} {...(reduce ? {} : pop)} transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }} className="relative">
                <Scene k={b.k} />
              </motion.div>
            </AnimatePresence>
            <p className="absolute bottom-0 text-center text-sm text-ink-soft">
              Step {b.n} of {BEATS.length} · {b.t}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

// The same story as a self-playing card for the hero (first screen), where most
// visitors stop: it shows how the system makes them money before any scroll.
export function HeroLoop({ className = "" }: { className?: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const [i, setI] = useState(0);
  const [held, setHeld] = useState(false);
  const playing = inView && !held && !reduce;

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => setI((x) => (x + 1) % BEATS.length), MS);
    return () => clearTimeout(t);
  }, [i, playing]);

  return (
    <div ref={ref} className={className}>
      <p className="mb-3 text-center font-mono text-[11px] uppercase tracking-[0.2em] text-amber-deep">How it works, in 30 seconds</p>
      <StoryCard i={i} setI={setI} playing={playing} setHeld={setHeld} size="h-[470px] sm:h-[560px]" />
    </div>
  );
}
