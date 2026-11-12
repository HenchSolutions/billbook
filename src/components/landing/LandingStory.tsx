"use client";

import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/core/utils";

const JOBS = [
  {
    manual: "Write the bill in the duplicate book",
    done: "Printed as a branded PDF, or shared on WhatsApp",
  },
  {
    manual: "Cross off stock in the stock register",
    done: "Stock drops batch by batch on its own",
  },
  {
    manual: "Post the amount to the party’s ledger",
    done: "The party’s balance updates as you save",
  },
  {
    manual: "Copy it into the sales register",
    done: "The register gains the line, ready to export",
  },
  { manual: "Add up GST at month end", done: "The GST/Tax summary already has it" },
];

/**
 * Five manual jobs struck off as the visitor scrolls, while the count of writes falls to one.
 * Invisible trigger blocks behind the pinned panel decide how many are struck.
 */
export function LandingStory() {
  const triggers = useRef<HTMLDivElement>(null);
  const [struck, setStruck] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStruck(JOBS.length);
      return;
    }
    const blocks = Array.from(triggers.current?.children ?? []) as HTMLElement[];
    const io = new IntersectionObserver(
      () => {
        // Count the blocks whose top has passed the middle of the viewport.
        const mid = window.innerHeight / 2;
        setStruck(
          Math.min(JOBS.length, blocks.filter((b) => b.getBoundingClientRect().top < mid).length),
        );
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    blocks.forEach((b) => io.observe(b));
    return () => io.disconnect();
  }, []);

  // Saving the bill is still one write; each other job struck off removes one.
  const writes = JOBS.length - Math.max(0, struck - 1);

  return (
    <section id="how" className="relative scroll-mt-16 border-b border-border">
      <div className="sticky top-14 flex min-h-[calc(100svh-3.5rem)] items-center py-8 motion-reduce:static sm:py-16">
        <div className="marketing-container grid gap-12 lg:grid-cols-[minmax(0,46rem)_minmax(0,20rem)] lg:items-center lg:gap-24">
          <div>
            <h2 className="max-w-[16ch] text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-foreground sm:text-5xl">
              Five jobs. One entry.
            </h2>
            <ol className="mt-8 space-y-4 sm:mt-10 sm:space-y-6">
              {JOBS.map((j, i) => {
                const off = i < struck;
                return (
                  <li key={j.manual} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3">
                    <span
                      className={cn(
                        "mt-1 flex h-6 w-6 items-center justify-center rounded-full border transition-colors duration-300",
                        off
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-input text-transparent",
                      )}
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />
                    </span>
                    <div>
                      <p
                        className={cn(
                          "text-lg font-medium transition-colors duration-300 sm:text-2xl lg:text-3xl",
                          off ? "text-muted-foreground" : "text-foreground",
                        )}
                      >
                        <span className="bb-strike" data-off={off || undefined}>
                          {j.manual}
                        </span>
                      </p>
                      <p
                        className={cn(
                          "mt-1 text-sm text-foreground transition-[opacity,transform] duration-300 sm:text-base lg:text-lg",
                          off ? "opacity-100" : "translate-y-1 opacity-0",
                        )}
                      >
                        {j.done}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="lg:border-l lg:border-border lg:pl-12">
            <p className="text-sm font-medium text-muted-foreground">Times you write this bill</p>
            <p
              aria-live="polite"
              className="mt-2 font-mono text-[clamp(3.5rem,12vw,9rem)] font-semibold tabular-nums leading-none tracking-[-0.04em] text-foreground"
            >
              {writes}
            </p>
            <p className="mt-2 max-w-[26ch] text-sm text-muted-foreground sm:mt-4 sm:text-base">
              {writes === 1
                ? "You save it once. BillBook does the other four."
                : "On paper, every book needs its own copy."}
            </p>
          </div>
        </div>
      </div>
      {/* Scroll length for the pinned panel: one block per job, shorter on phones. */}
      <div
        ref={triggers}
        aria-hidden
        className="pointer-events-none -mt-[calc(100svh-3.5rem)] motion-reduce:hidden"
      >
        {JOBS.map((j) => (
          <div key={j.manual} className="h-[28svh] lg:h-[45svh]" />
        ))}
        <div className="h-[calc(100svh-3.5rem)]" />
      </div>
    </section>
  );
}
