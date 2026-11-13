import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BillPad } from "@/components/landing/BillPad";
import { DayMark } from "@/components/landing/DayMark";
import { CounterScene } from "@/components/landing/StoryScenes";

export function LandingTrySection() {
  return (
    <section id="try" className="relative overflow-hidden bg-primary text-primary-foreground">
      <div className="marketing-container relative grid gap-12 py-20 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-center lg:gap-20 lg:py-28">
        <div>
          <DayMark onDark hour="afternoon" time="1:00 pm" label="Mehta Hardware at the counter" />
          <h2 className="max-w-[12ch] text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-primary-foreground sm:text-5xl">
            Try a bill. Then save it.
          </h2>
          <p className="mt-5 max-w-[30ch] text-lg leading-relaxed text-primary-foreground/80">
            Change the item, quantity, rate or GST slab. Save it, and the carbon copy shows what
            landed in your books.
          </p>
          <div className="mt-8">
            <Button
              asChild
              size="lg"
              className="bg-accent text-accent-foreground hover:bg-accent/90"
            >
              <Link href="/?auth=signup">Start free</Link>
            </Button>
          </div>
          <div className="mt-12 max-w-sm">
            <CounterScene />
          </div>
        </div>
        <div className="mx-auto w-full max-w-[46rem] lg:mx-0">
          <div className="lg:-rotate-1">
            <BillPad />
          </div>
        </div>
      </div>
    </section>
  );
}
