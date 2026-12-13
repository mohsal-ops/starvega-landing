import { GUARANTEE, REGULARS as R } from "@/lib/pricing";
import { SITE } from "@/lib/site";
import { PitchPhone } from "./PitchPhone";
import { PitchTracker } from "./PitchTracker";
import { YesButton } from "./YesButton";

// The prospect page, in the order a cold owner needs (Mark Satterfield's six):
// outcome headline -> their situation -> what it costs them (their own dish)
// -> the system and why it's different -> proof -> one clear, tiny next step.
// Their live site stays at the top: it's the thing nobody else sends them.
// Every block is 1-2 lines: owners read this on a phone between orders.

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
export type Dish = { name: string; price: number; image: string | null };

const host = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return u;
  }
};
const usd = (n: number) => `$${n % 1 ? n.toFixed(2) : n}`;
const PAY_NOW = "/start?plan=founding";
// The app's cut, per offer.ts: "apps take 20-30% of every order".
const CUT = [0.2, 0.3] as const;
// Real client sites (same as lib/showcase.ts, which is a client module and
// can't be read here). Screens: public/showcase/<key>-m.webp.
const PROOF = [
  { key: "sj", name: "Southern Jerks", city: "Houston, TX", url: "https://southernjerkshtx.com" },
  { key: "bases", name: "Bases Burgers", city: "Houston, TX", url: "https://bases-nine.vercel.app" },
  { key: "doubledip", name: "Double Dip", city: "Washington, DC", url: "https://double-dip.vercel.app" },
];

export function PitchView({ p, spots, token, dish }: { p: Pitch; spots: number; token: string; dish: Dish | null }) {
  const where = [p.city, p.state].filter(Boolean).join(", ");
  const qr = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=0&data=${encodeURIComponent(`${p.siteUrl}/?ref=bag`)}`;
  const founding = spots > 0;
  const price = dish?.price ?? 30;
  const cut = `${usd(Math.round(price * CUT[0]))}–${usd(Math.round(price * CUT[1]))}`;

  return (
    <main className="min-h-screen overflow-x-clip bg-paper pb-24 text-ink sm:pb-0">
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

      {/* 1 · OUTCOME + their live site */}
      <section data-track-section="Hero: their site" className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-10 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:pt-14">
        <div>
          <div className="mb-6 flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.logoUrl} alt="" className="h-12 w-12 rounded-2xl border border-line bg-bg object-contain p-1" />
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-deep">
              {p.name}
              {where && <span className="text-ink-soft"> · {where}</span>}
            </p>
          </div>
          <h1 className="text-[clamp(2.1rem,5vw,3.6rem)] font-semibold leading-[1.04] tracking-[-0.035em]">
            The customers DoorDash finds you, <span className="italic text-amber-deep">ordering straight from you</span> next time.
          </h1>
          <p className="mt-6 max-w-xl text-[18px] leading-[1.55] text-ink-soft">
            I already built {p.name} its own ordering site, with your real menu and photos. It&apos;s live in that phone.
            Touch it.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <YesButton token={token} big withNext />
            <a
              href={p.dashboardUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center rounded-full border border-ink/15 bg-bg px-6 py-4 text-[15px] font-medium hover:border-ink/40"
            >
              See your dashboard ↗
            </a>
          </div>
          <p className="mt-4 text-[13px] text-ink-soft">Nothing to pay now · first month free · cancel any time</p>
        </div>

        <PitchPhone siteUrl={p.siteUrl} name={p.name} />
      </section>

      {/* 2 + 3 · THEIR SITUATION, and what it costs (their own dish) */}
      <section data-track-section="Right now + the cost" className="px-5 pb-24 sm:px-8">
        <div className="mx-auto grid max-w-6xl gap-5 lg:grid-cols-[1fr_1fr]">
          <div className="rounded-[2rem] border border-line bg-bg p-8 sm:p-10">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink-soft">Right now</p>
            <p className="mt-4 text-[clamp(1.5rem,3.2vw,2.1rem)] font-semibold leading-[1.15] tracking-[-0.02em]">
              It&apos;s DoorDash, Uber Eats, or a phone call.
            </p>
            <p className="mt-4 text-[16.5px] leading-relaxed text-ink-soft">
              The app finds you a customer. Then it keeps them: their number, their next order, and a cut of it.
            </p>
          </div>

          <div className="relative overflow-hidden rounded-[2rem] bg-ink p-8 text-white sm:p-10">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-loss-bright">What doing nothing costs</p>
            <div className="mt-5 flex items-center gap-4">
              {dish?.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={dish.image} alt="" className="h-20 w-20 shrink-0 rounded-2xl object-cover" />
              )}
              <div>
                <p className="text-[15px] text-white/60">{dish ? `Your ${dish.name}` : "A $30 order"}</p>
                <p className="text-[clamp(1.4rem,3vw,1.9rem)] font-semibold leading-tight">
                  {usd(price)} on the app → <span className="text-loss-bright">{cut} to the app</span>
                </p>
              </div>
            </div>
            <p className="mt-5 text-[16px] leading-relaxed text-white/70">
              On the next order too, and the one after. And on a slow Tuesday you can&apos;t text them, because you
              never got their number.
            </p>
          </div>
        </div>
      </section>

      {/* 4 · THE SYSTEM, and why it's different */}
      <section data-track-section="The 4 steps" className="bg-ink px-5 py-24 text-white sm:px-8">
        <div className="mx-auto max-w-6xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber">The Second Order Rule</p>
          <p className="mt-5 max-w-4xl text-[clamp(1.7rem,4vw,2.8rem)] font-semibold leading-[1.12] tracking-[-0.025em]">
            Keep the apps for new customers.{" "}
            <span className="text-white/50">The first order is theirs.</span> Every order after that is yours.
          </p>
          <p className="mt-5 max-w-2xl text-[16.5px] leading-relaxed text-white/65">
            Not another app to run. I do it for you, in four steps:
          </p>

          <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Step n="01" title="Catch" text="A card in every delivery bag. They scan, and next time they order from you.">
              <div className="flex items-center gap-3 rounded-xl bg-[#fbf7f0] p-3 text-ink">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-bold">{p.name}</p>
                  <p className="text-[11px] leading-snug text-ink-soft">Next time, order straight from our kitchen.</p>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qr} alt={`QR code to ${p.name}'s site`} className="h-14 w-14 shrink-0 rounded bg-white p-1" />
              </div>
              <p className="mt-2 text-[11px] text-white/45">Real QR: scan it.</p>
            </Step>
            <Step n="02" title="Collect" text="A card on every table too: guests scan, get a free item next visit, and join your text club.">
              <div className="rounded-xl bg-white p-3 text-ink">
                <p className="text-[13px] font-semibold">Join the {p.name} club</p>
                <div className="mt-2 rounded-lg bg-ink py-1.5 text-center text-[12px] font-semibold text-white">I&apos;m in</div>
              </div>
            </Step>
            <Step n="03" title="Bring back" text={`${R.textCampaignsPerMonth} texts a month on your slow nights. I write and send them; you say ok.`}>
              <div className="rounded-2xl rounded-bl-md bg-[#eaeaea] px-3 py-2 text-[12.5px] leading-snug text-ink">
                {p.name}: Tuesday only, free fries with any order. Tap to order 👉 {host(p.siteUrl)}
              </div>
            </Step>
            <Step n="04" title="Count" text="Each month you see what came back: direct orders, and money that stayed with you.">
              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="rounded-xl bg-white/10 py-2">
                  <p className="text-[18px] font-semibold text-gain-bright">64</p>
                  <p className="text-[10px] text-white/55">direct orders</p>
                </div>
                <div className="rounded-xl bg-white/10 py-2">
                  <p className="text-[18px] font-semibold text-gain-bright">$0</p>
                  <p className="text-[10px] text-white/55">app fees</p>
                </div>
              </div>
              <p className="mt-2 text-[11px] text-white/45">Example report.</p>
            </Step>
          </div>
        </div>
      </section>

      {/* 5 · PROOF */}
      <section data-track-section="Proof: real restaurants" className="px-5 py-24 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-deep">Not a promise, a working system</p>
          <h2 className="mt-3 max-w-2xl text-[clamp(1.7rem,4vw,2.6rem)] font-semibold leading-[1.1] tracking-[-0.025em]">
            Real restaurants already run on it. Open one and order.
          </h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-3">
            {PROOF.map((s) => (
              <a
                key={s.key}
                href={s.url}
                target="_blank"
                rel="noreferrer"
                data-track={`Proof site: ${s.name}`}
                className="group overflow-hidden rounded-[1.75rem] border border-line bg-bg transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-ink/10"
              >
                <div className="h-56 overflow-hidden bg-paper">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/showcase/${s.key}-m.webp`} alt={`${s.name} website`} loading="lazy" className="w-full object-cover object-top transition duration-700 group-hover:-translate-y-6" />
                </div>
                <div className="flex items-center justify-between p-4">
                  <div>
                    <p className="text-[15px] font-semibold">{s.name}</p>
                    <p className="text-[13px] text-ink-soft">{s.city}</p>
                  </div>
                  <span className="text-[13px] text-ink-soft group-hover:text-ink">Open ↗</span>
                </div>
              </a>
            ))}
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-[1.2fr_1fr]">
            <div className="rounded-[1.75rem] border-2 border-gain bg-gain/5 p-7">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-gain">The guarantee</p>
              <p className="mt-2 text-[22px] font-semibold leading-snug">
                {GUARANTEE.headline}
              </p>
              <p className="mt-2 text-[14px] text-ink-soft">Your part: the card in every bag, the cards on your tables, an ok on each text. We do the marketing.</p>
            </div>
            <div className="flex items-center gap-4 rounded-[1.75rem] border border-line bg-bg p-7">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-ink text-xl font-semibold text-white">B</span>
              <div>
                <p className="text-[16px] leading-snug">
                  I&apos;m Ben. One person, start to finish: I build it, run it, and answer you myself.
                </p>
                <a href={SITE.instagramDmUrl} target="_blank" rel="noreferrer" className="mt-1 inline-block text-[14px] text-ink-soft underline underline-offset-4 hover:text-ink">
                  Ask me anything on Instagram
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6 · THE NEXT STEP: what they get, what it costs, how to start, what happens next */}
      <section id="next" data-track-section="Next step + price" className="px-5 pb-24 sm:px-8">
        <div className="relative mx-auto max-w-4xl overflow-hidden rounded-[2.5rem] bg-ink p-8 text-white sm:p-12">
          <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-40 blur-3xl" style={{ background: "var(--gradient-sphere)" }} />
          <div className="relative">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-amber px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.15em]">
                {founding ? "Founding partner" : R.name}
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
            <h2 className="mt-5 text-[clamp(1.9rem,4.5vw,2.9rem)] font-semibold leading-[1.08] tracking-[-0.03em]">One tap. I do the rest.</h2>

            <ol className="mt-8 grid gap-4 sm:grid-cols-4">
              {[
                ["Tap yes", "Nothing to pay, nothing to fill in."],
                ["I message you", "Today, wherever we've been talking."],
                ["Pick your address", "Your own domain, about $12 a year. Yours."],
                ["You're live", "Usually within 2 days. Cards, club and texts start."],
              ].map(([t, d], i) => (
                <li key={t} className="rounded-2xl bg-white/5 p-4">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-amber text-[13px] font-bold">{i + 1}</span>
                  <p className="mt-3 text-[15px] font-semibold">{t}</p>
                  <p className="mt-1 text-[13px] leading-snug text-white/60">{d}</p>
                </li>
              ))}
            </ol>

            <div className="mt-8 grid gap-6 border-t border-white/10 pt-8 sm:grid-cols-3">
              {founding ? (
                <>
                  <Price big="$0" small="setup" strike={`$${R.setup}`} />
                  <Price big="Free" small="first month" />
                  <Price big={`$${R.foundingMonthly}`} small="a month after, for life" strike={`$${R.monthly}`} />
                </>
              ) : (
                <>
                  <Price big={`$${R.setup}`} small="setup" />
                  <Price big={`$${R.monthly}`} small="a month" />
                </>
              )}
            </div>
            <p className="mt-5 text-[14px] text-white/55">
              Includes: this site and your dashboard, bag and table cards, your text club, {R.textCampaignsPerMonth} texts a month, birthday and reward reminders, a bring-a-friend offer,
              your Google order button, hosting and changes. No commission, cancel any time.
            </p>

            <div className="mt-8">
              <YesButton token={token} big dark withNext />
            </div>
            <a href={PAY_NOW} className="mt-4 inline-block text-[13px] text-white/50 underline underline-offset-4 hover:text-white">
              Rather start on your own? Sign up now
            </a>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section data-track-section="FAQ" className="px-5 pb-28 sm:px-8">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-[clamp(1.5rem,3.4vw,2.1rem)] font-semibold tracking-[-0.025em]">Fair questions</h2>
          <div className="mt-6 divide-y divide-line border-y border-line">
            {[
              ["Do I have to leave DoorDash or Uber Eats?", "No. Keep them for new customers. The bag card makes their next order come to you."],
              ["Is the site really mine?", "Yes. It's already built with your menu, you get your own login, and it stays yours."],
              ["What do I have to do?", "Put a card in every bag, keep the cards on your tables, and say ok to each text."],
              ["Can I stop?", "Any month, from your dashboard. No contract."],
            ].map(([q, a]) => (
              <details key={q} className="group py-5">
                <summary data-track={`FAQ: ${q}`} className="flex cursor-pointer list-none items-center justify-between gap-4 text-[17px] font-medium">
                  {q}
                  <span className="text-xl text-ink-soft transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-[16px] leading-relaxed text-ink-soft">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* mobile: the one next step, always in reach */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/90 p-3 backdrop-blur sm:hidden">
        <YesButton token={token} label="Yes, put it live · free month" />
      </div>
    </main>
  );
}

function Step({ n, title, text, children }: { n: string; title: string; text: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-5">
      <div className="flex items-baseline gap-2">
        <span className="font-mono text-[11px] text-amber">{n}</span>
        <h3 className="text-[20px] font-semibold tracking-[-0.02em]">{title}</h3>
      </div>
      <p className="mt-2 flex-1 text-[14px] leading-relaxed text-white/60">{text}</p>
      <div className="mt-5">{children}</div>
    </div>
  );
}

function Price({ big, small, strike }: { big: string; small: string; strike?: string }) {
  return (
    <div>
      {strike && <p className="text-[14px] text-white/40 line-through">{strike}</p>}
      <p className="text-[clamp(2rem,4.5vw,2.8rem)] font-semibold leading-none tracking-[-0.03em]">{big}</p>
      <p className="mt-2 text-[14px] text-white/60">{small}</p>
    </div>
  );
}
