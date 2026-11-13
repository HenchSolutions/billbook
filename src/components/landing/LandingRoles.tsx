"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { RoleScene } from "@/components/landing/RoleScenes";
import { cn } from "@/lib/core/utils";
import { DayMark } from "@/components/landing/DayMark";

const ROLES: { tab: string; title: string; points: string[] }[] = [
  {
    tab: "Owner",
    title: "See who owes you, and what is running low.",
    points: [
      "Every party’s balance stays current as bills and receipts are saved.",
      "Email balance reminders and share finalised invoices on WhatsApp.",
      "Low-stock alerts flag what to reorder, and the audit log shows who changed what.",
    ],
  },
  {
    tab: "Counter staff",
    title: "Bill in seconds, and only see what the job needs.",
    points: [
      "Pick items from stock while billing, and GST works itself out.",
      "Record a receipt and split it across the invoices it pays.",
      "Role groups decide what each person can open.",
    ],
  },
  {
    tab: "Accountant",
    title: "Registers that already add up.",
    points: [
      "Nine registers export as CSV, PDF or Excel.",
      "The GST/Tax summary exports as HTML.",
      "Invoice numbers follow the financial year.",
    ],
  },
];

/** One business, three people: a tab switch between what each of them gets, set in type. */
export function LandingRoles() {
  const id = useId();
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const section = useRef<HTMLElement>(null);
  // Rules draw in once the section is on screen, then again on every tab change.
  const [seen, setSeen] = useState(false);
  const role = ROLES[active]!;

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onKey = (e: KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = (active + d + ROLES.length) % ROLES.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <section ref={section} className="border-b border-border py-20 lg:py-28">
      <div className="marketing-container grid gap-12 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-20">
        <div>
          <DayMark hour="afternoon" time="4:00 pm" label="The whole team, one set of books" />
          <h2 className="max-w-[14ch] text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-foreground sm:text-5xl">
            One business. Three people. One set of books.
          </h2>
          {/* The active person's day, drawn; swaps with the tab. */}
          <div key={active} className="bb-swap mt-8 max-w-[16rem] sm:mt-10 sm:max-w-none">
            <RoleScene index={active} />
          </div>
        </div>

        <div>
          {/* The switch sits on top of the text it changes, like the app's own segmented filters. */}
          <div
            role="tablist"
            aria-label="Who uses BillBook"
            onKeyDown={onKey}
            className="inline-flex rounded-lg border border-border bg-muted p-1"
          >
            {ROLES.map((r, i) => (
              <button
                key={r.tab}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${id}-tab-${i}`}
                aria-selected={i === active}
                aria-controls={`${id}-panel`}
                tabIndex={i === active ? 0 : -1}
                onClick={() => setActive(i)}
                className={cn(
                  "min-h-11 rounded-md px-4 text-sm font-medium transition-[background-color,color,box-shadow] duration-150 ease-out sm:min-h-10",
                  i === active
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {r.tab}
              </button>
            ))}
          </div>

          <div
            key={active}
            id={`${id}-panel`}
            role="tabpanel"
            aria-labelledby={`${id}-tab-${active}`}
            className="bb-swap mt-10"
          >
            <h3 className="max-w-[22ch] text-balance text-3xl font-semibold leading-tight tracking-[-0.025em] text-foreground sm:text-4xl lg:text-5xl">
              {role.title}
            </h3>
            <ul className="mt-10 grid gap-x-10 gap-y-6 sm:grid-cols-3">
              {role.points.map((p, i) => (
                <li key={p} className="relative pt-4 leading-relaxed text-foreground">
                  {/* Grey track, navy rule drawn over it, and a blue dot running ahead. */}
                  <span aria-hidden className="absolute inset-x-0 top-0 h-0.5 bg-border" />
                  {seen ? (
                    <>
                      <span
                        aria-hidden
                        className="bb-rule absolute inset-x-0 top-0 h-0.5 bg-primary"
                        style={{ animationDelay: `${i * 140}ms` }}
                      />
                      <span
                        aria-hidden
                        className="bb-rule-dot absolute -top-[3px] h-2 w-2 rounded-full bg-accent shadow-[0_0_10px_hsl(var(--accent))]"
                        style={{ animationDelay: `${i * 140}ms` }}
                      />
                    </>
                  ) : null}
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
