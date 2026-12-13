import { MockupForm } from "@/components/MockupForm";
import { HeroLoop } from "@/components/sections/RegularsLoop";
import { REGULARS } from "@/lib/pricing";

// SECTION 1 - HERO (offer v3: regulars, not commission). Most real visitors never scroll past this screen, so the
// whole pitch AND the ask live here: headline, the two-part promise (orders
// without commission + regulars who come back), the 3-field mockup form, and four real client
// sites (one per design) cycling beside it. 2026-12-13: the right side is now the
// 30-second "how it makes you money" story; the real client designs moved to the
// Designs strip right under the hero (Roast Room verdict). Server-rendered and paint-ready: no scroll/JS
// reveals gate the headline, so it is the fast LCP element.
export default function Hook() {
  return (
    <section id="hook" className="relative overflow-hidden bg-bg px-4 pb-8 pt-24 sm:px-10 sm:pb-10 sm:pt-32">
      <div
        aria-hidden
        className="pointer-events-none absolute right-[-10%] top-[8%] -z-10 h-[46vh] w-[46vh] rounded-full opacity-20 blur-3xl"
        style={{ backgroundImage: "var(--gradient-sphere)" }}
      />

      <div className="mx-auto grid w-full max-w-6xl items-start gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
        <div>
          <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.22em] text-ink-soft">For restaurants on DoorDash, Uber Eats &amp; Grubhub</p>

          <h1 className="font-display text-[clamp(2.3rem,6.6vw,4.3rem)] font-semibold uppercase leading-[0.95] tracking-[-0.015em] text-ink">
            <span className="block">
              The apps bring them <span className="text-loss">once</span>.
            </span>
            <span className="block">
              We bring them <span className="hero-pop text-gain">back</span>.
            </span>
          </h1>

          <p className="mt-6 max-w-[48ch] text-[18px] leading-[1.5] text-ink-soft">
            A card in every delivery bag turns app customers into <strong className="font-semibold text-ink">regulars who order straight from you</strong>.
            Then we <strong className="font-semibold text-ink">text them on your slow nights</strong>. Your own site, no commission.{" "}
            <strong className="font-semibold text-ink">We run the whole thing, so it&apos;s not one more app for you to manage.</strong>
          </p>

          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-gain/30 bg-gain/10 px-4 py-2 text-[15px] font-medium text-gain">
            <span aria-hidden>✓</span> {REGULARS.guaranteeOrders} direct orders in {REGULARS.guaranteeDays} days, or you don&apos;t pay
          </div>
          <p className="mt-3 text-[15px] text-ink-soft">
            Founding price: <strong className="font-semibold text-ink">$0 setup</strong>, <strong className="font-semibold text-ink">first month free</strong>, then ${REGULARS.foundingMonthly}/month. Cancel anytime.
          </p>

          <HeroLoop className="mt-8 lg:hidden" />

          <div className="mt-7 rounded-2xl border border-line bg-paper p-4 sm:p-6">
            <p className="text-[17px] font-semibold tracking-tight text-ink">
              Your free <span className="text-amber-deep">Direct-Orders Kit</span>. 3 things, $0.
            </p>
            <ul className="mt-2.5 space-y-1.5 text-sm text-ink-soft">
              <li className="flex gap-2">
                <span aria-hidden className="mt-0.5 font-bold text-gain">✓</span>
                <span>A real sample of <strong className="font-medium text-ink">your</strong> ordering site, your logo and menu <span className="text-ink-soft/70">(agencies charge $500+)</span></span>
              </li>
              <li className="flex gap-2">
                <span aria-hidden className="mt-0.5 font-bold text-gain">✓</span>
                <span>Bag cards designed for you, ready to print <span className="text-ink-soft/70">(designers charge $150+)</span></span>
              </li>
              <li className="flex gap-2">
                <span aria-hidden className="mt-0.5 font-bold text-gain">✓</span>
                <span>Your commission-loss report: what the apps take you for each month <span className="text-ink-soft/70">(a paid audit, free)</span></span>
              </li>
            </ul>
            <p className="mb-4 mt-3 text-sm text-ink-soft">Made for your restaurant, texted to you in 24 hours. No card, no catch.</p>
            <MockupForm placement="hero" />
          </div>

        </div>

        <div className="hidden lg:sticky lg:top-24 lg:block">
          <HeroLoop />
        </div>
      </div>
    </section>
  );
}
