"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/track-client";
import { openWidget } from "@/lib/widget-cta";
import { PACKAGES, CARE_MONTHLY_USD, CARE_FREE_MONTHS, REGULARS } from "@/lib/pricing";

// The page's "see your own number" moment (offer v3: repeat orders). The owner
// drags their monthly delivery-app sales and picks their DoorDash tier. RED is
// what the apps take on REPEAT orders (new customers stay on the apps), GREEN is
// what they keep when those regulars order direct (+ a conservative loyalty
// estimate), set against the Regulars System's monthly price. Every assumption
// is printed under the result.

const CARD_FEE = 0.03; // typical card processing on their own site
const LOYALTY_JOIN = 0.2; // 1 in 5 customers join the club (assumption, stated)
const LOYALTY_LIFT = 0.2; // members visit ~20% more (cited industry figure)
const TIERS = [15, 25, 30];
// Share of sales that comes from repeat customers: 65%, the LOW end of the
// 65-80% industry figure cited in the Loyalty section. Only these move to the site.
const REPEAT_SHARE = 0.65;
const SITE_PRICE = PACKAGES.find((p) => p.popular)?.price ?? 999;

const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

// Animates a number toward its target (~450ms ease-out). Cheap: one rAF loop
// only while a value is changing.
function useTween(target: number) {
  const [v, setV] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / 450);
      const val = a + (target - a) * (1 - Math.pow(1 - k, 3));
      from.current = val;
      setV(val);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    // Safety net: if frames are throttled (background tab, low-power mode),
    // land on the real number anyway - never show a stale figure.
    const snap = setTimeout(() => {
      cancelAnimationFrame(raf);
      from.current = target;
      setV(target);
    }, 600);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(snap);
    };
  }, [target]);
  return v;
}

export function ProfitCalculator() {
  const [sales, setSales] = useState(6000);
  const [rate, setRate] = useState(25);
  const [used, setUsed] = useState(false);

  const touch = () => {
    if (used) return;
    setUsed(true);
    track("calc_used");
  };

  const repeat = sales * REPEAT_SHARE;
  const lostMonth = repeat * (rate / 100);
  const keptMonth = repeat * (rate / 100 - CARD_FEE);
  const loyaltyMonth = sales * LOYALTY_JOIN * LOYALTY_LIFT;
  const gainMonth = keptMonth + loyaltyMonth;
  const timesOver = gainMonth / REGULARS.foundingMonthly;
  const paybackDays = Math.max(1, Math.ceil(SITE_PRICE / (gainMonth / 30)));

  const tLost = useTween(lostMonth);
  const tLostYear = useTween(lostMonth * 12);
  const tKept = useTween(keptMonth);
  const tLoyalty = useTween(loyaltyMonth);
  const tGainYear = useTween(gainMonth * 12);

  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 sm:p-8">
      {/* inputs */}
      <label className="block">
        <span className="flex items-baseline justify-between gap-3">
          <span className="text-base text-white/75">Your monthly sales through delivery apps</span>
          <span className="text-2xl font-semibold tabular-nums text-white">{usd(sales)}</span>
        </span>
        <input
          type="range"
          min={1000}
          max={30000}
          step={500}
          value={sales}
          onChange={(e) => {
            touch();
            setSales(Number(e.target.value));
          }}
          aria-label="Monthly sales through delivery apps"
          className="calc-range mt-4 w-full"
        />
      </label>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm text-white/60">DoorDash plan:</span>
        {TIERS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              touch();
              setRate(t);
            }}
            aria-pressed={rate === t}
            className={`min-h-[44px] rounded-full border px-4 text-sm font-semibold transition-colors ${
              rate === t ? "border-white bg-white text-ink" : "border-white/20 text-white/70 hover:border-white/50"
            }`}
          >
            {t}%
          </button>
        ))}
      </div>

      {/* every $100 order, as two bars */}
      <div className="mt-8 space-y-3">
        <p className="text-sm text-white/60">Every $100 order:</p>
        <Bar label="On the apps" keep={100 - rate} cut={rate} cutLabel={`-$${rate} commission`} tone="loss" />
        <Bar label="On your site" keep={97} cut={3} cutLabel="-$3 card fee" tone="gain" />
      </div>

      {/* results */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-loss-bright/30 bg-loss-bright/[0.08] p-5">
          <p className="text-sm font-medium text-loss-bright">Today: your regulars reorder on the apps</p>
          <p className="mt-2 text-[clamp(2.25rem,8vw,3rem)] font-semibold leading-none tracking-[-0.02em] tabular-nums text-loss-bright">
            -{usd(tLost)}
            <span className="text-base font-medium text-loss-bright/70"> /month</span>
          </p>
          <p className="mt-2 text-white/70">
            <span className="font-semibold tabular-nums text-loss-bright">-{usd(tLostYear)}</span> a year in commission on repeat orders
          </p>
        </div>
        <div className="rounded-2xl border border-gain-bright/30 bg-gain-bright/[0.08] p-5">
          <p className="text-sm font-medium text-gain-bright">When they order from you instead</p>
          <p className="mt-2 text-[clamp(2.25rem,8vw,3rem)] font-semibold leading-none tracking-[-0.02em] tabular-nums text-gain-bright">
            +{usd(tGainYear)}
            <span className="text-base font-medium text-gain-bright/70"> /year</span>
          </p>
          <ul className="mt-3 space-y-1 text-sm text-white/70">
            <li>
              <span className="font-semibold tabular-nums text-gain-bright">+{usd(tKept)}</span>/mo you keep on repeat orders
            </li>
            <li>
              <span className="font-semibold tabular-nums text-gain-bright">+{usd(tLoyalty)}</span>/mo from regulars coming back more often
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-4 rounded-2xl bg-white p-5 text-ink sm:flex-row sm:items-center sm:justify-between">
        <p className="text-lg font-semibold leading-snug">
          {timesOver >= 1.5 ? (
            <>
              The {REGULARS.name} is {usd(REGULARS.foundingMonthly)} a month (founding price). At your numbers it brings back{" "}
              <span className="whitespace-nowrap text-gain">{usd(gainMonth)} a month</span>.
            </>
          ) : (
            <>
              Own the site for {usd(SITE_PRICE)}. At your numbers it pays for itself in{" "}
              <span className="whitespace-nowrap text-gain">
                {paybackDays} {paybackDays === 1 ? "day" : "days"}
              </span>
              .
            </>
          )}
        </p>
        <button
          type="button"
          onClick={() => openWidget("offer")}
          className="min-h-[52px] shrink-0 rounded-xl bg-amber px-6 font-semibold text-ink hover:bg-[#f0904a]"
        >
          Get my free mockup
        </button>
      </div>

      <PlatformCompare />

      <p className="mt-4 text-xs leading-relaxed text-white/45">
        This is a guess, not a promise. New customers stay on the apps. It counts only repeat orders (65% of sales, the low end of the usual 65-80%) moving to your site, with about a 3% card fee. Regulars: if 1 in 5 customers join your club and come about 20% more often (the normal number for club members). Founding price: $0 setup, first month free, then {usd(REGULARS.foundingMonthly)} a month, month to month. Or own the site from {usd(Math.min(...PACKAGES.map((p) => p.price)))} once.
      </p>
    </div>
  );
}

function Bar({ label, keep, cut, cutLabel, tone }: { label: string; keep: number; cut: number; cutLabel: string; tone: "loss" | "gain" }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs text-white/60">
        <span>{label}</span>
        <span className={tone === "loss" ? "text-loss-bright" : "text-white/50"}>
          you keep <span className={`font-semibold ${tone === "loss" ? "text-white" : "text-gain-bright"}`}>${keep}</span> · {cutLabel}
        </span>
      </div>
      <div className="flex h-4 overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full transition-[width] duration-500 ease-out ${tone === "loss" ? "bg-white/70" : "bg-gain-bright"}`}
          style={{ width: `${keep}%` }}
        />
        <div
          className={`h-full transition-[width] duration-500 ease-out ${tone === "loss" ? "bg-loss-bright" : "bg-white/25"}`}
          style={{ width: `${cut}%` }}
        />
      </div>
    </div>
  );
}

// ── 3-year view: monthly platform (fee + per-order cut) vs a one-time site ────
// Competitor numbers are PRESETS from public pricing, dated and editable. Card
// processing is left out of both sides because you pay it either way.
const PRICES_AS_OF = "October 11, 2026";
const PRESETS = [
  { id: "owner_flex", label: "Owner.com Flex", monthly: 249, pct: 5 },
  { id: "owner_flat", label: "Owner.com Flat", monthly: 499, pct: 0 },
  { id: "custom", label: "Other", monthly: 199, pct: 0 },
] as const;

function PlatformCompare() {
  const [open, setOpen] = useState(false);
  const [preset, setPreset] = useState<(typeof PRESETS)[number]["id"]>("owner_flex");
  const [monthly, setMonthly] = useState<number>(PRESETS[0].monthly);
  const [pct, setPct] = useState<number>(PRESETS[0].pct);
  const [orders, setOrders] = useState(300);
  const [avg, setAvg] = useState(30);
  const [used, setUsed] = useState(false);
  const touch = () => {
    if (used) return;
    setUsed(true);
    track("calc_platform_used");
  };

  const monthlySales = orders * avg;
  const platform3y = 36 * (monthly + (monthlySales * pct) / 100);
  const site3y = SITE_PRICE + (36 - CARE_FREE_MONTHS) * CARE_MONTHLY_USD;
  const diff = platform3y - site3y;

  const num = (label: string, value: number, set: (n: number) => void, prefix = "", suffix = "") => (
    <label className="block text-sm text-white/70">
      {label}
      <span className="mt-1 flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-2">
        {prefix && <span className="text-white/50">{prefix}</span>}
        <input
          type="number"
          min={0}
          value={value}
          onChange={(e) => {
            touch();
            set(Math.max(0, Number(e.target.value) || 0));
          }}
          className="w-full bg-transparent tabular-nums text-white outline-none"
        />
        {suffix && <span className="text-white/50">{suffix}</span>}
      </span>
    </label>
  );

  if (!open)
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-4 w-full rounded-2xl border border-white/15 px-5 py-4 text-left text-white/80 hover:border-white/35"
      >
        Paying a monthly fee for your site now? <span className="font-semibold text-white">Compare 3 years →</span>
      </button>
    );

  return (
    <div className="mt-4 rounded-2xl border border-white/15 p-5">
      <p className="font-semibold text-white">3 years: monthly platform vs. your own site</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={preset === p.id}
            onClick={() => {
              touch();
              setPreset(p.id);
              setMonthly(p.monthly);
              setPct(p.pct);
            }}
            className={`min-h-[40px] rounded-full border px-4 text-sm font-semibold ${
              preset === p.id ? "border-white bg-white text-ink" : "border-white/20 text-white/70 hover:border-white/50"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {num("Monthly fee", monthly, setMonthly, "$")}
        {num("Fee per order", pct, setPct, "", "%")}
        {num("Orders a month", orders, setOrders)}
        {num("Average order", avg, setAvg, "$")}
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-loss-bright/30 bg-loss-bright/[0.08] p-4">
          <p className="text-sm text-loss-bright">Monthly platform, 3 years</p>
          <p className="mt-1 text-3xl font-semibold tabular-nums text-loss-bright">{usd(platform3y)}</p>
        </div>
        <div className="rounded-xl border border-gain-bright/30 bg-gain-bright/[0.08] p-4">
          <p className="text-sm text-gain-bright">Your own site, 3 years</p>
          <p className="mt-1 text-3xl font-semibold tabular-nums text-gain-bright">{usd(site3y)}</p>
          <p className="mt-1 text-xs text-white/60">build price + care ($39/mo after the free first year), no commission</p>
        </div>
      </div>
      {diff > 0 && (
        <p className="mt-3 text-white/80">
          That&apos;s <span className="font-semibold text-gain-bright">{usd(diff)}</span> more on the platform over 3 years.
        </p>
      )}
      <p className="mt-3 text-xs leading-relaxed text-white/45">
        Presets use public pricing as of {PRICES_AS_OF}. Please check before you decide, and change any number above. Card
        fees are left out of both sides because you pay them either way. Guest fees some platforms add are not counted here.
        Optional add-ons like our loyalty texts are extra.
      </p>
    </div>
  );
}
