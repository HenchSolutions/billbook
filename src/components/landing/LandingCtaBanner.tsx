import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DayMark } from "@/components/landing/DayMark";
import { NightShopScene } from "@/components/landing/StoryScenes";

export function LandingCtaBanner() {
  return (
    <section className="bg-background py-16 lg:py-24">
      <div className="marketing-container">
        {/* One glowing card: the ledger grid and blue light from the hero, closing the page. */}
        <div className="relative overflow-hidden rounded-3xl bg-[hsl(222_47%_10%)] px-6 py-16 text-center text-primary-foreground sm:px-12 lg:py-24">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,hsl(0_0%_100%/0.06)_1px,transparent_1px),linear-gradient(to_bottom,hsl(0_0%_100%/0.06)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_60%_70%_at_50%_100%,black,transparent)]"
          />
          <div
            aria-hidden
            className="bb-glow pointer-events-none absolute -bottom-48 left-1/2 h-[30rem] w-[50rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,hsl(217_84%_53%/0.55),transparent)] blur-2xl"
          />
          <div className="relative">
            <div className="mx-auto mb-8 max-w-sm">
              <NightShopScene />
            </div>
            <DayMark onDark hour="night" time="9:00 pm" label="Shutter down, books balanced" />
            <h2 className="mx-auto max-w-[18ch] text-balance text-4xl font-semibold leading-[1.02] tracking-[-0.035em] sm:text-6xl">
              <span className="bg-gradient-to-b from-white to-white/70 bg-clip-text text-transparent">
                Your next bill, done properly.
              </span>
            </h2>
            <p className="mx-auto mt-5 max-w-[40ch] text-lg text-primary-foreground/70">
              Set up your business, add your items and send the first GST invoice today. 30-day
              trial.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button
                asChild
                size="lg"
                className="h-12 w-full rounded-full bg-accent px-8 text-base text-accent-foreground shadow-[0_0_0_1px_hsl(217_84%_70%/0.5),0_10px_40px_-8px_hsl(var(--accent)/0.8)] hover:bg-accent/90 sm:w-auto"
              >
                <Link href="/?auth=signup">Start free</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="group h-12 w-full rounded-full border-primary-foreground/20 bg-transparent px-7 text-base text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground sm:w-auto"
              >
                <Link href="/contact">
                  Talk to us
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
