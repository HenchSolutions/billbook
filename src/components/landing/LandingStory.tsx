"use client";

import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/core/utils";
import { DayMark } from "@/components/landing/DayMark";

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

type Point = { x: number; y: number };
/** Marker centres (rail) and, when the counter sits beside the list, one thread per job into it. */
type Geometry = { markers: Point[]; threads: string[] };

const PARTICLES_PER_THREAD = 3;
const FLOW_SECONDS = 2.6;

/**
 * Five manual jobs struck off as the visitor scrolls, while the count of writes falls to one.
 * Invisible trigger blocks behind the pinned panel decide how many are struck; a rail fills
 * with scroll and each struck job sends particles along a thread into the counter.
 */
export function LandingStory() {
  const triggers = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLParagraphElement>(null);
  const markerEls = useRef<(HTMLSpanElement | null)[]>([]);
  const textEls = useRef<(HTMLSpanElement | null)[]>([]);
  const [struck, setStruck] = useState(0);
  const [progress, setProgress] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [geo, setGeo] = useState<Geometry | null>(null);

  // Scroll position drives both the step count and the rail's continuous fill.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setReduced(true);
      setStruck(JOBS.length);
      setProgress(1);
      return;
    }
    const blocks = (Array.from(triggers.current?.children ?? []) as HTMLElement[]).slice(
      0,
      JOBS.length,
    );
    let frame = 0;
    const update = () => {
      frame = 0;
      const mid = window.innerHeight / 2;
      const tops = blocks.map((b) => b.getBoundingClientRect().top);
      const first = tops[0] ?? 0;
      const span = (tops[tops.length - 1] ?? first) - first || 1;
      setStruck(tops.filter((t) => t < mid).length);
      setProgress(Math.min(1, Math.max(0, (mid - first) / span)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Measure where the rail and threads go; re-measure when the layout changes.
  useEffect(() => {
    const measure = () => {
      const p = panel.current?.getBoundingClientRect();
      const c = counter.current?.getBoundingClientRect();
      if (!p || !c) return;
      const markers = markerEls.current.map((m) => {
        const r = m?.getBoundingClientRect();
        return r
          ? { x: r.left - p.left + r.width / 2, y: r.top - p.top + r.height / 2 }
          : { x: 0, y: 0 };
      });
      const textRight = Math.max(
        ...textEls.current.map((t) => (t ? t.getBoundingClientRect().right - p.left : 0)),
      );
      const ex = c.left - p.left - 20;
      const ey = c.top - p.top + c.height / 2;
      // Threads need open space between the list and the counter (wide screens only).
      const beside = ex - textRight > 96;
      const threads = beside
        ? textEls.current.map((t, i) => {
            const r = t?.getBoundingClientRect();
            const sx = (r ? r.right - p.left : textRight) + 16;
            const sy = markers[i]?.y ?? ey;
            const bend = (ex - sx) * (0.45 + i * 0.04);
            return `M ${sx} ${sy} C ${sx + bend} ${sy}, ${ex - bend} ${ey}, ${ex} ${ey}`;
          })
        : [];
      setGeo({ markers, threads });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (panel.current) ro.observe(panel.current);
    void document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, []);

  // Saving the bill is still one write; each other job struck off removes one.
  const writes = JOBS.length - Math.max(0, struck - 1);
  const done = writes === 1;
  const first = geo?.markers[0];
  const last = geo?.markers[geo.markers.length - 1];
  const headY = first && last ? first.y + (last.y - first.y) * progress : 0;

  return (
    <section id="how" className="relative scroll-mt-16 border-b border-border">
      <div className="sticky top-14 flex min-h-[calc(100svh-3.5rem)] items-center py-8 motion-reduce:static sm:py-16">
        <div
          ref={panel}
          className="marketing-container relative grid gap-12 lg:grid-cols-[minmax(0,46rem)_minmax(0,20rem)] lg:items-center lg:gap-24"
        >
          {geo && first && last ? (
            <svg
              aria-hidden
              className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            >
              {/* Rail through the markers: grey track, blue fill to the scroll position. */}
              <line
                x1={first.x}
                y1={first.y}
                x2={last.x}
                y2={last.y}
                className="stroke-border"
                strokeWidth={2}
              />
              {struck > 0 ? (
                <>
                  <line
                    x1={first.x}
                    y1={first.y}
                    x2={first.x}
                    y2={headY}
                    className="stroke-accent"
                    strokeWidth={2}
                    strokeLinecap="round"
                  />
                  <circle cx={first.x} cy={headY} r={11} className="fill-accent/15" />
                  <circle cx={first.x} cy={headY} r={4} className="fill-accent" />
                </>
              ) : null}

              {/* One thread per struck job; particles carry the entry into the counter. */}
              {geo.threads.slice(0, struck).map((d, i) => (
                <g key={i}>
                  <path
                    id={`bb-thread-${i}`}
                    d={d}
                    pathLength={1}
                    fill="none"
                    className="bb-thread stroke-accent/25"
                    strokeWidth={1.5}
                  />
                  {reduced
                    ? null
                    : Array.from({ length: PARTICLES_PER_THREAD }, (_, k) => (
                        <circle key={k} r={i === struck - 1 ? 3 : 2.25} className="fill-accent">
                          <animateMotion
                            dur={`${FLOW_SECONDS}s`}
                            begin={`${(k * FLOW_SECONDS) / PARTICLES_PER_THREAD + i * 0.2}s`}
                            repeatCount="indefinite"
                            calcMode="spline"
                            keyTimes="0;1"
                            keySplines="0.45 0 0.55 1"
                          >
                            <mpath href={`#bb-thread-${i}`} />
                          </animateMotion>
                          <animate
                            attributeName="opacity"
                            values="0;1;1;0"
                            keyTimes="0;0.15;0.8;1"
                            dur={`${FLOW_SECONDS}s`}
                            begin={`${(k * FLOW_SECONDS) / PARTICLES_PER_THREAD + i * 0.2}s`}
                            repeatCount="indefinite"
                          />
                        </circle>
                      ))}
                </g>
              ))}
            </svg>
          ) : null}

          <div className="relative">
            <DayMark hour="morning" time="9:00 am" label="Sharma Traders opens" />
            <h2 className="max-w-[16ch] text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-foreground sm:text-5xl">
              Five jobs. One entry.
            </h2>
            <ol className="mt-8 space-y-4 sm:mt-10 sm:space-y-6">
              {JOBS.map((j, i) => {
                const off = i < struck;
                return (
                  <li key={j.manual} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3">
                    <span
                      ref={(el) => {
                        markerEls.current[i] = el;
                      }}
                      className={cn(
                        "relative mt-1 flex h-6 w-6 items-center justify-center rounded-full border transition-colors duration-300",
                        off
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-input bg-background text-transparent",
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
                        <span
                          ref={(el) => {
                            textEls.current[i] = el;
                          }}
                          className="bb-strike"
                          data-off={off || undefined}
                        >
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

          <div className="relative lg:border-l lg:border-border lg:pl-12">
            <p className="text-sm font-medium text-muted-foreground">Times you write this bill</p>
            <p
              ref={counter}
              aria-live="polite"
              className={cn(
                "mt-2 w-fit font-mono text-[clamp(3.5rem,12vw,9rem)] font-semibold tabular-nums leading-none tracking-[-0.04em] transition-colors duration-500",
                done ? "text-accent" : "text-foreground",
              )}
            >
              <span key={writes} className="bb-swap inline-block">
                {writes}
              </span>
            </p>
            <p className="mt-2 max-w-[26ch] text-sm text-muted-foreground sm:mt-4 sm:text-base">
              {done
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
