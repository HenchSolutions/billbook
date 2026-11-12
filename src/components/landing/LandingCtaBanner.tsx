import Link from "next/link";
import { Button } from "@/components/ui/button";

export function LandingCtaBanner() {
  return (
    <section className="relative bg-primary text-primary-foreground">
      <div className="bb-perf bb-perf-light absolute inset-x-0 top-0 h-4" aria-hidden />
      <div className="marketing-container flex flex-col gap-10 py-24 lg:flex-row lg:items-end lg:justify-between lg:py-28">
        <div>
          <h2 className="max-w-2xl text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-primary-foreground sm:text-5xl">
            Your next bill, done properly.
          </h2>
          <p className="mt-4 text-primary-foreground/80">30-day trial.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
            <Link href="/?auth=signup">Start free</Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
          >
            <Link href="/contact">Contact</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
