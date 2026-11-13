import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeroBackdrop } from "@/components/landing/HeroBackdrop";
import { ProductTour } from "@/components/landing/ProductTour";

const PROOF = ["CGST, SGST and IGST on every bill", "Batch-wise stock", "30-day trial"];

export function LandingHeroSection() {
  return (
    // Deep navy stage; the product window rises out of it and the page turns white below.
    <section className="relative overflow-hidden bg-[linear-gradient(to_bottom,hsl(222_47%_10%)_0,hsl(var(--primary))_calc(100%-13rem),hsl(var(--background))_calc(100%-13rem))] text-primary-foreground">
      <HeroBackdrop />
      <div className="marketing-container relative pb-16 pt-14 sm:pt-20 lg:pb-28 lg:pt-24">
        <div className="mx-auto max-w-4xl text-center">
          <a
            href="#try"
            className="bb-shine group relative inline-flex min-h-9 items-center gap-2 overflow-hidden rounded-full border border-primary-foreground/15 bg-primary-foreground/[0.06] px-4 text-sm text-primary-foreground/85 backdrop-blur transition-colors hover:border-primary-foreground/30 hover:text-primary-foreground"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_hsl(var(--accent))]" />
            Try a GST bill right on this page
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
              aria-hidden
            />
          </a>

          <h1 className="mx-auto mt-7 max-w-[14ch] text-balance text-[clamp(2.9rem,7vw,6rem)] font-semibold leading-[0.92] tracking-[-0.045em]">
            <span className="bg-gradient-to-b from-white to-white/75 bg-clip-text text-transparent">
              Billing without
            </span>{" "}
            <span className="bg-gradient-to-r from-[hsl(210_100%_88%)] via-white to-[hsl(217_84%_72%)] bg-clip-text text-transparent">
              the paperwork.
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-[44ch] text-lg leading-relaxed text-primary-foreground/75 sm:text-xl">
            GST invoices, receipts, stock, ledgers and registers in one place. One bill updates
            every book, so nothing is typed twice.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Button
              asChild
              size="lg"
              className="h-12 rounded-full bg-accent px-7 text-base text-accent-foreground shadow-[0_0_0_1px_hsl(217_84%_70%/0.5),0_10px_40px_-8px_hsl(var(--accent)/0.8)] hover:bg-accent/90"
            >
              <Link href="/?auth=signup">Start free</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="group h-12 rounded-full border-primary-foreground/20 bg-primary-foreground/[0.04] px-6 text-base text-primary-foreground backdrop-blur hover:bg-primary-foreground/10 hover:text-primary-foreground"
            >
              <a href="#how">
                See how it works
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden
                />
              </a>
            </Button>
          </div>
          <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-primary-foreground/65">
            {PROOF.map((p) => (
              <li key={p} className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-accent" strokeWidth={2.5} aria-hidden />
                {p}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mt-16 lg:mt-20">
          {/* A blue horizon line the product window rises from. */}
          <div
            aria-hidden
            className="absolute inset-x-[10%] top-24 h-px bg-gradient-to-r from-transparent via-accent to-transparent opacity-70 blur-[1px]"
          />
          <ProductTour />
        </div>
      </div>
    </section>
  );
}
