import { REGULARS as R } from "@/lib/pricing";
import { SITE } from "@/lib/site";
import { PitchPhone } from "./PitchPhone";
import { PitchTracker } from "./PitchTracker";

// The prospect page's look. Everything is told with THEIR name and THEIR site,
// so it reads like something made for them (it was), not a sales page.

export type Pitch = {
  name: string;
  slug: string;
  siteUrl: string;
  dashboardUrl: string;
  logoUrl: string;
  city: string | null;
  state: string | null;
  category: string | null;
  live: boolean;
};

const host = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return u;
  }
};

const START = "/start?plan=founding";

export function PitchView({ p, spots, token }: { p: Pitch; spots: number; token: string }) {
  const where = [p.city, p.state].filter(Boolean).join(", ");
  const qr = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=0&data=${encodeURIComponent(`${p.siteUrl}/?ref=bag`)}`;
  const founding = spots > 0;

  return (
    <main className="min-h-screen overflow-x-clip bg-paper text-ink">
      <PitchTracker token={token} siteUrl={p.siteUrl} />
      {/* top bar */}
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 pt-5 sm:px-8">
        <a href="/" className="flex items-center gap-2 text-[15px] font-semibold tracking-tight">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-ink text-[13px] text-white">S</span>
          Starvega
        </a>
        <span className="rounded-full border border-line bg-bg px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-soft">
          Private · made for {p.name}
        </span>
      </div>

      {/* 1 · HERO: their site, playing */}
      <section data-track-section="Hero: their site" className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-12 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:pt-16">
        <div>
          <div className="mb-6 flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.logoUrl} alt="" className="h-12 w-12 rounded-2xl border border-line bg-bg object-contain p-1" />
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-deep">
              {p.name}
              {where && <span className="text-ink-soft"> · {where}</span>}
            </p>
          </div>
          <h1 className="text-[clamp(2.4rem,6vw,4.2rem)] font-semibold leading-[1.02] tracking-[-0.035em]">
            Your website is <span className="italic text-amber-deep">already built.</span>
          </h1>
          <p className="mt-6 max-w-xl text-[19px] leading-[1.55] text-ink-soft">
            Not a mockup. That&apos;s your real menu and your real photos, live right now. Touch the phone, open a
            dish, add it to the cart. It&apos;s yours.
          </p>

          <ul className="mt-8 flex flex-wrap gap-2.5">
            {["Your menu & photos", "Orders come straight to you", "No commission, ever", "Your own dashboard"].map((t) => (
              <li key={t} className="inline-flex items-center gap-2 rounded-full border border-line bg-bg px-3.5 py-1.5 text-[14px]">
                <span className="grid h-4 w-4 place-items-center rounded-full bg-gain text-[9px] font-bold text-white">✓</span>
                {t}
              </li>
            ))}
          </ul>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href={START}
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-amber px-7 py-4 text-[16px] font-semibold text-white shadow-lg shadow-amber/30 transition hover:bg-amber-deep"
            >
              Make it live: first month free
              <span className="transition group-hover:translate-x-0.5">→</span>
            </a>
            <a
              href={p.dashboardUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/15 bg-bg px-6 py-4 text-[15px] font-medium hover:border-ink/40"
            >
              See your dashboard ↗
            </a>
          </div>
          <p className="mt-4 text-[13px] text-ink-soft">
            $0 setup · then ${R.foundingMonthly}/month for life · cancel any time
          </p>
        </div>

        <PitchPhone siteUrl={p.siteUrl} name={p.name} />
      </section>

      {/* 2 · THE IDEA */}
      <section data-track-section="The Second Order Rule" className="bg-ink px-5 py-24 text-white sm:px-8">
        <div className="mx-auto max-w-4xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber">The Second Order Rule</p>
          <p className="mt-6 text-[clamp(1.8rem,4.4vw,3.1rem)] font-semibold leading-[1.12] tracking-[-0.025em]">
            DoorDash is the best way to find a customer, and the worst way to keep one.
          </p>
          <p className="mt-6 text-[clamp(1.4rem,3.4vw,2.3rem)] font-semibold leading-[1.2] tracking-[-0.02em] text-white/55">
            The first order is theirs. <span className="text-white">Every order after that should be yours.</span>
          </p>
          <p className="mt-10 max-w-2xl text-[17px] leading-relaxed text-white/65">
            Keep the apps for new customers. A website alone doesn&apos;t bring anyone back, a system does. So I run one
            for {p.name}, done for you, in four steps.
          </p>
        </div>
      </section>

      {/* 3 · THE SYSTEM, with their name */}
      <section data-track-section="The 4 steps" className="px-5 py-24 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-deep">The Regulars System</p>
          <h2 className="mt-3 max-w-2xl text-[clamp(1.9rem,4.5vw,3rem)] font-semibold leading-[1.08] tracking-[-0.03em]">
            How {p.name} keeps the second order.
          </h2>

          <div className="mt-14 grid gap-5 md:grid-cols-2">
            {/* Catch */}
            <Step n="01" title="Catch" text="A card in every delivery bag. Next time, they scan and order from you, not the app.">
              <div className="mx-auto flex w-full max-w-[340px] rotate-[-2deg] items-center gap-4 rounded-2xl border border-line bg-[#fbf7f0] p-5 shadow-xl shadow-ink/10">
                <div className="flex-1">
                  <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-ink-soft">Thanks for ordering</p>
                  <p className="mt-1 text-[19px] font-bold leading-tight">{p.name}</p>
                  <p className="mt-2 text-[13px] leading-snug text-ink-soft">Next time, order straight from our kitchen.</p>
                  <p className="mt-3 truncate font-mono text-[11px] text-ink">{host(p.siteUrl)}</p>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qr} alt={`QR code to ${p.name}'s site`} className="h-24 w-24 shrink-0 rounded-md bg-white p-1.5" />
              </div>
              <p className="mt-4 text-center text-[12px] text-ink-soft">Real QR. Scan it with your phone.</p>
            </Step>

            {/* Collect */}
            <Step n="02" title="Collect" text="They join your text club in one tap: at checkout, at the counter, on the tables.">
              <div className="mx-auto w-full max-w-[320px] rounded-2xl border border-line bg-bg p-5 shadow-xl shadow-ink/10">
                <p className="text-[15px] font-semibold">Join the {p.name} club</p>
                <p className="mt-1 text-[13px] text-ink-soft">Member deals by text. No spam.</p>
                <div className="mt-4 rounded-xl border border-line px-3 py-2.5 text-[13px] text-ink-soft">Your phone number</div>
                <div className="mt-3 rounded-xl bg-ink py-2.5 text-center text-[14px] font-semibold text-white">I&apos;m in</div>
              </div>
            </Step>

            {/* Bring back */}
            <Step n="03" title="Bring back" text={`${R.textCampaignsPerMonth} texts a month on your slow nights. I write and send them, you just say ok.`}>
              <div className="mx-auto w-full max-w-[320px] rounded-[2rem] border border-line bg-bg p-4 shadow-xl shadow-ink/10">
                <p className="text-center text-[10px] font-medium text-ink-soft">Tuesday 4:30 PM</p>
                <div className="mt-2 max-w-[90%] rounded-2xl rounded-bl-md bg-[#eaeaea] px-3.5 py-2.5 text-[13.5px] leading-snug">
                  {p.name}: Tuesday only, free fries with any order. Tap to order 👉 {host(p.siteUrl)}
                </div>
                <div className="ml-auto mt-2 w-fit rounded-2xl rounded-br-md bg-[#0a84ff] px-3.5 py-2 text-[13.5px] text-white">
                  On my way to order 🔥
                </div>
              </div>
            </Step>

            {/* Count */}
            <Step n="04" title="Count" text="Every month you see what came back: orders, money kept, people in your club.">
              <div className="mx-auto w-full max-w-[340px] rounded-2xl border border-line bg-bg p-5 shadow-xl shadow-ink/10">
                <div className="flex items-center justify-between">
                  <p className="text-[14px] font-semibold">Monthly report</p>
                  <span className="rounded-full bg-paper px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-ink-soft">Example</span>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  {[
                    ["64", "direct orders"],
                    ["$0", "app fees"],
                    ["212", "in your club"],
                  ].map(([v, l]) => (
                    <div key={l} className="rounded-xl bg-paper px-2 py-3">
                      <p className="text-[22px] font-semibold tracking-tight text-gain">{v}</p>
                      <p className="text-[11px] text-ink-soft">{l}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex h-14 items-end gap-1.5">
                  {[22, 30, 26, 41, 38, 55, 48, 62, 70, 66, 84, 100].map((h, i) => (
                    <span key={i} className="flex-1 rounded-t bg-gain/80" style={{ height: `${h}%` }} />
                  ))}
                </div>
              </div>
            </Step>
          </div>
        </div>
      </section>

      {/* 4 · WHAT YOU GET */}
      <section data-track-section="What you get" className="px-5 pb-24 sm:px-8">
        <div className="mx-auto grid max-w-6xl gap-10 rounded-[2.5rem] border border-line bg-bg p-8 sm:p-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-deep">Done for you</p>
            <h2 className="mt-3 text-[clamp(1.7rem,3.8vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.025em]">
              You cook. I do the rest.
            </h2>
            <p className="mt-4 text-[16px] leading-relaxed text-ink-soft">
              One person, start to finish. I build it, I run it, and I answer you myself.
            </p>
          </div>
          <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {[
              "This website, with your menu and photos",
              "Your own dashboard: orders, menu, hours",
              "Bag cards designed for you",
              "Your text club, set up everywhere",
              `${R.textCampaignsPerMonth} texts a month, written and sent by me`,
              "Google listing's order button points to you",
              "Every order rings your phone and kitchen",
              "Hosting, fixes and changes. No commission.",
            ].map((t) => (
              <li key={t} className="flex gap-3 text-[15.5px] leading-snug">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-gain text-[10px] font-bold text-white">✓</span>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5 · OFFER */}
      <section data-track-section="The offer + price" id="offer" className="px-5 pb-24 sm:px-8">
        <div className="relative mx-auto max-w-3xl overflow-hidden rounded-[2.5rem] bg-ink p-8 text-white sm:p-12">
          <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-40 blur-3xl" style={{ background: "var(--gradient-sphere)" }} />
          <div className="relative">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-amber px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-white">
                {founding ? "Founding partner" : "Regulars System"}
              </span>
              {founding && (
                <span className="flex items-center gap-1.5 text-[13px] text-white/70">
                  {Array.from({ length: R.foundingSpots }).map((_, i) => (
                    <span key={i} className={`h-2 w-2 rounded-full ${i < R.foundingSpots - spots ? "bg-white/25" : "bg-amber"}`} />
                  ))}
                  <span className="ml-1">
                    {spots} of {R.foundingSpots} spots left
                  </span>
                </span>
              )}
            </div>

            {founding ? (
              <>
                <div className="mt-8 grid gap-6 sm:grid-cols-3">
                  <Price big="$0" small="setup" strike={`$${R.setup}`} />
                  <Price big="Free" small="first month" />
                  <Price big={`$${R.foundingMonthly}`} small="a month, for life" strike={`$${R.monthly}`} />
                </div>
                <p className="mt-8 text-[16px] leading-relaxed text-white/70">
                  The site is yours to keep. The only thing you buy is your own domain (about $12 a year), and I connect it
                  for you.
                </p>
              </>
            ) : (
              <div className="mt-8 grid gap-6 sm:grid-cols-2">
                <Price big={`$${R.setup}`} small="setup" />
                <Price big={`$${R.monthly}`} small="a month" />
              </div>
            )}

            <div className="mt-8 rounded-2xl border border-gain/40 bg-gain/10 p-5">
              <p className="text-[16px] font-semibold text-gain-bright">
                {R.guaranteeOrders} direct orders in {R.guaranteeDays} days, or you don&apos;t pay.
              </p>
              <p className="mt-1 text-[14px] text-white/60">Month to month. Stop any month from your dashboard.</p>
            </div>

            <a
              href={START}
              className="group mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-amber px-7 py-4 text-[17px] font-semibold text-white transition hover:bg-amber-deep"
            >
              {founding ? "Claim my spot" : "Start my plan"} <span className="transition group-hover:translate-x-0.5">→</span>
            </a>
          </div>
        </div>
      </section>

      {/* 6 · FAQ */}
      <section data-track-section="FAQ" className="px-5 pb-24 sm:px-8">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-[clamp(1.6rem,3.6vw,2.3rem)] font-semibold tracking-[-0.025em]">Fair questions</h2>
          <div className="mt-8 divide-y divide-line border-y border-line">
            {[
              ["Do I have to leave DoorDash or Uber Eats?", "No. Keep them for new customers. The bag card makes their next order come to you."],
              ["What do I have to do?", "Put a card in every bag, keep the QR on the counter, and say ok to each text. That's it."],
              ["Is the site really mine?", "Yes. It's already built with your menu. You get your own login, and it stays yours."],
              ["What if it doesn't work?", `If it doesn't bring you ${R.guaranteeOrders} direct orders in your first ${R.guaranteeDays} days, you don't pay.`],
              ["Can I change the menu, prices or photos?", "Any time, from your dashboard, or just text me and I'll do it."],
            ].map(([q, a]) => (
              <details key={q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[17px] font-medium">
                  {q}
                  <span className="text-xl text-ink-soft transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-[16px] leading-relaxed text-ink-soft">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 7 · FROM BEN */}
      <section data-track-section="Note from Ben" className="px-5 pb-32 sm:px-8">
        <div className="mx-auto flex max-w-3xl flex-col items-start gap-6 rounded-[2rem] border border-line bg-bg p-8 sm:flex-row sm:items-center sm:p-10">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-ink text-xl font-semibold text-white">B</span>
          <div className="flex-1">
            <p className="text-[17px] leading-relaxed">
              I built this for {p.name} before asking for anything. If you like it, it&apos;s yours. If something
              should change, tell me and I&apos;ll change it.
            </p>
            <p className="mt-2 text-[14px] text-ink-soft">Ben, Starvega · I help restaurants keep the second order.</p>
          </div>
          <a
            href={SITE.instagramDmUrl}
            target="_blank"
            rel="noreferrer"
            className="shrink-0 rounded-full border border-ink/15 px-5 py-3 text-[15px] font-medium hover:border-ink/40"
          >
            Ask me anything
          </a>
        </div>
      </section>

      {/* mobile sticky CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/90 p-3 backdrop-blur sm:hidden">
        <a href={START} className="flex items-center justify-center rounded-full bg-amber py-3.5 text-[16px] font-semibold text-white">
          {founding ? `Claim my spot · first month free` : "Start my plan"}
        </a>
      </div>
    </main>
  );
}

function Step({ n, title, text, children }: { n: string; title: string; text: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-[2rem] border border-line bg-bg">
      <div className="p-7 pb-0">
        <div className="flex items-baseline gap-3">
          <span className="font-mono text-[12px] text-amber-deep">{n}</span>
          <h3 className="text-[24px] font-semibold tracking-[-0.02em]">{title}</h3>
        </div>
        <p className="mt-2 max-w-md text-[15.5px] leading-relaxed text-ink-soft">{text}</p>
      </div>
      <div className="mt-6 flex flex-1 flex-col justify-center bg-paper/70 px-6 py-10">{children}</div>
    </div>
  );
}

function Price({ big, small, strike }: { big: string; small: string; strike?: string }) {
  return (
    <div>
      {strike && <p className="text-[14px] text-white/40 line-through">{strike}</p>}
      <p className="text-[clamp(2.2rem,5vw,3rem)] font-semibold leading-none tracking-[-0.03em]">{big}</p>
      <p className="mt-2 text-[14px] text-white/60">{small}</p>
    </div>
  );
}
