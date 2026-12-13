import { PreviewLink } from "@/components/PreviewWindow";
import { Showcase, ShowcaseStrip } from "@/components/Showcase";

// Real client sites, one per design, right under the hero: the proof an owner
// checking us out after a DM looks for (kept within one scroll of the top).
export default function Designs() {
  return (
    <section id="designs" className="bg-bg px-4 pb-16 sm:px-10 sm:pb-24">
      <div className="mx-auto w-full max-w-6xl">
        <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.22em] text-ink-soft">Live now</p>
        <h2 className="mb-6 max-w-[30ch] text-[clamp(1.5rem,4.5vw,2.3rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-ink">
          Real restaurants already on it. Yours can wear any of these designs.
        </h2>
        <div className="hidden lg:block lg:mx-auto lg:max-w-3xl">
          <Showcase />
        </div>
        <ShowcaseStrip className="lg:hidden" />
        <PreviewLink className="mt-2 lg:hidden" />
      </div>
    </section>
  );
}
