"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/core/utils";
import {
  AppWindow,
  ScreenGst,
  ScreenLedger,
  ScreenNewInvoices,
  ScreenRegister,
  ScreenSettledInvoices,
  ScreenStock,
} from "@/components/landing/DemoScreens";

type Callout = { label: string; value: string };

const STOPS: {
  tab: string;
  title: string;
  active: string;
  screen: ReactNode;
  callouts: [Callout, Callout];
}[] = [
  {
    tab: "Invoices",
    title: "Sales invoices",
    active: "Invoices",
    screen: <ScreenNewInvoices />,
    callouts: [
      { label: "Saved", value: "INV-000047 · ₹3,360.00" },
      { label: "Shared on WhatsApp", value: "Mehta Hardware" },
    ],
  },
  {
    tab: "Receipts",
    title: "Sales invoices",
    active: "Receipts",
    screen: <ScreenSettledInvoices />,
    callouts: [
      { label: "Paid in full", value: "INV-000047" },
      { label: "One receipt, two bills", value: "REC-000031" },
    ],
  },
  {
    tab: "Stock",
    title: "Stock",
    active: "Stock",
    screen: <ScreenStock />,
    callouts: [
      { label: "INV-000047", value: "Steel utensil set −2" },
      { label: "Low stock", value: "Copper bottle · 6 nos" },
    ],
  },
  {
    tab: "Ledgers",
    title: "Party ledger",
    active: "Parties",
    screen: <ScreenLedger />,
    callouts: [
      { label: "INV-000047", value: "+₹3,360.00" },
      { label: "Running balance", value: "₹8,720.00 Dr" },
    ],
  },
  {
    tab: "Registers",
    title: "Sales register",
    active: "Reports",
    screen: <ScreenRegister />,
    callouts: [
      { label: "Line added", value: "INV-000047" },
      { label: "Export", value: "CSV · PDF · Excel" },
    ],
  },
  {
    tab: "GST",
    title: "GST summary",
    active: "Reports",
    screen: <ScreenGst />,
    callouts: [
      { label: "INV-000047 · CGST + SGST", value: "₹360.00" },
      { label: "Total tax · October", value: "₹57,880.00" },
    ],
  },
];

/** Sets amounts, counts and document numbers in Geist Mono, leaving words in the sans. */
const FIGURE = /([+−]?₹[\d,.]+(?:\s?Dr)?|[A-Z]{3}-\d+|[+−]?\d[\d,.]*)/;

function Figures({ text }: { text: string }) {
  return text.split(FIGURE).map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className="font-mono">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

const DWELL_MS = 5200;

/**
 * The page's one look at the real app: a tab rail walks through six screens, each with two callouts.
 * It plays on its own until the visitor takes over; the window flattens from a tilt as it scrolls in.
 */
export function ProductTour() {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [paused, setPaused] = useState(true);
  const stop = STOPS[active]!;

  // Autoplay only with motion allowed, while on screen and not hovered or focused.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setAuto(false);
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setPaused(!e?.isIntersecting), {
      threshold: 0.4,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!auto || paused) return;
    const t = window.setTimeout(() => setActive((a) => (a + 1) % STOPS.length), DWELL_MS);
    return () => window.clearTimeout(t);
  }, [active, auto, paused]);

  // The window starts tilted back and settles flat as it rises into view.
  useEffect(() => {
    const el = stage.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const top = el.getBoundingClientRect().top;
      const p = Math.min(
        1,
        Math.max(0, (window.innerHeight * 0.9 - top) / (window.innerHeight * 0.55)),
      );
      el.style.setProperty("--tilt", `${(1 - p) * 14}deg`);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Keep the active tab in view inside the scrollable rail (phones), without scrolling the page.
  useEffect(() => {
    const tab = tabs.current[active];
    const rail = tab?.closest<HTMLElement>("[data-rail]");
    if (!tab || !rail) return;
    rail.scrollTo({
      left: tab.offsetLeft - rail.clientWidth / 2 + tab.offsetWidth / 2,
      behavior: "smooth",
    });
  }, [active]);

  const choose = (i: number) => {
    setAuto(false);
    setActive(i);
  };

  const onKey = (e: KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = (active + d + STOPS.length) % STOPS.length;
    choose(next);
    tabs.current[next]?.focus();
  };

  return (
    <div
      ref={root}
      id="features"
      className="scroll-mt-20"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div
        data-rail
        className="-mx-4 overflow-x-auto px-4 pb-2 [mask-image:linear-gradient(to_right,black_82%,transparent)] [scrollbar-width:none] sm:mx-0 sm:px-0 sm:[mask-image:none] [&::-webkit-scrollbar]:hidden"
      >
        <div
          role="tablist"
          aria-label="Inside BillBook"
          onKeyDown={onKey}
          className="mx-auto flex w-max gap-1 rounded-full border border-primary-foreground/15 bg-primary-foreground/[0.06] p-1"
        >
          {STOPS.map((s, i) => (
            <button
              key={s.tab}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${id}-tab-${i}`}
              aria-selected={i === active}
              aria-controls={`${id}-panel`}
              tabIndex={i === active ? 0 : -1}
              onClick={() => choose(i)}
              className={cn(
                "relative min-h-11 overflow-hidden rounded-full px-4 text-sm font-medium transition-colors duration-200 sm:min-h-10 sm:px-5",
                i === active
                  ? "bg-primary-foreground text-primary"
                  : "text-primary-foreground/75 hover:text-primary-foreground",
              )}
            >
              {s.tab}
              {/* Dwell progress for the playing stop: shows the tour moves on by itself. */}
              {i === active && auto && (
                <span
                  key={`${active}-${paused}`}
                  aria-hidden
                  className="bb-dwell absolute inset-x-3 bottom-1 h-0.5 origin-left rounded-full bg-accent"
                  style={{
                    animationDuration: `${DWELL_MS}ms`,
                    animationPlayState: paused ? "paused" : "running",
                  }}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-primary-foreground/75">
        Follow one sample bill, <span className="font-mono">INV-000047</span>, through every book.
      </p>

      <div
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-${active}`}
        className="relative mx-auto mt-6 flex max-w-[72rem] flex-col [perspective:1800px] lg:block"
      >
        <p className="sr-only">
          {stop.tab}: {stop.callouts.map((c) => `${c.label}, ${c.value}`).join("; ")}. Sample data.
        </p>
        <div ref={stage} className="bb-tilt">
          {/* Glass bezel and a blue glow, so the window has an edge against the navy. */}
          <div className="relative rounded-2xl border border-primary-foreground/15 bg-primary-foreground/[0.06] p-1.5 shadow-[0_40px_120px_-30px_hsl(217_84%_45%/0.65)] backdrop-blur sm:p-2">
            <div key={active} className="bb-stage" data-on="true">
              <AppWindow title={stop.title} active={stop.active}>
                {stop.screen}
              </AppWindow>
            </div>
          </div>
        </div>

        {/* Callouts: float over the window's edges on desktop, sit in a row below it on phones. */}
        <div
          key={`c-${active}`}
          aria-hidden
          className="order-first mx-auto mb-5 grid w-full max-w-2xl grid-cols-2 gap-3 lg:pointer-events-none lg:absolute lg:inset-0 lg:z-10 lg:mb-0 lg:block lg:max-w-none"
        >
          {stop.callouts.map((c, i) => (
            <div
              key={c.label}
              className={cn(
                "bb-callout rounded-xl border border-border bg-card px-4 py-3 text-foreground shadow-[0_24px_50px_-20px_hsl(222_47%_6%/0.6)] lg:absolute lg:w-64",
                // Hanging off the window's bottom corners, so no row or menu item is covered.
                i === 0 ? "lg:-bottom-14 lg:-left-10" : "lg:-bottom-16 lg:-right-10",
              )}
              style={{ animationDelay: `${180 + i * 140}ms` }}
            >
              <p className="text-xs text-muted-foreground sm:text-sm">{c.label}</p>
              <p className="mt-0.5 break-words text-sm font-medium tabular-nums sm:text-base">
                <Figures text={c.value} />
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
