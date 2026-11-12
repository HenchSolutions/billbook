import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ProductTour } from "@/components/landing/ProductTour";

export function LandingHeroSection() {
  return (
    // The navy ends behind the product window, so the window straddles the hero and the page.
    <section className="relative overflow-hidden bg-[linear-gradient(to_bottom,hsl(var(--primary))_0,hsl(var(--primary))_calc(100%-14rem),hsl(var(--background))_calc(100%-14rem))] text-primary-foreground">
      {/* A soft lift of light behind the headline, in the navy's own hue. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[38rem] bg-[radial-gradient(ellipse_55%_60%_at_50%_0%,hsl(222_47%_34%/0.9),transparent)]"
      />
      <div className="marketing-container relative pb-16 pt-12 sm:pt-16 lg:pb-20 lg:pt-14">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="mx-auto max-w-[14ch] text-balance text-[clamp(2.75rem,6.2vw,5.25rem)] font-semibold leading-[0.95] tracking-[-0.035em] text-primary-foreground">
            Billing without the paperwork.
          </h1>
          <p className="mx-auto mt-5 max-w-[44ch] text-lg leading-relaxed text-primary-foreground/80 sm:text-xl">
            GST invoices, receipts, stock, ledgers and registers in one place. One bill updates
            every book, so nothing is typed twice.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-4">
            <Button
              asChild
              size="lg"
              className="bg-accent text-accent-foreground hover:bg-accent/90"
            >
              <Link href="/?auth=signup">Start free</Link>
            </Button>
            <a
              href="#how"
              className="inline-flex min-h-11 items-center text-sm font-medium text-primary-foreground underline decoration-primary-foreground/40 underline-offset-4 hover:decoration-primary-foreground"
            >
              See how it works
            </a>
          </div>
          <p className="mt-4 text-sm text-primary-foreground/70">30-day trial.</p>
        </div>

        <div className="mt-12 lg:mt-10">
          <ProductTour />
        </div>
      </div>
    </section>
  );
}
