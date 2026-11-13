"use client";

import { useEffect, useRef } from "react";

/**
 * Hero stage: a fading ledger grid, two slow navy-and-blue glows, and a soft light that follows
 * the pointer. Decorative only; the glows hold still under reduced motion.
 */
export function HeroBackdrop() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const section = el?.parentElement;
    if (!el || !section) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const r = section.getBoundingClientRect();
        el.style.setProperty("--spot-x", `${e.clientX - r.left}px`);
        el.style.setProperty("--spot-y", `${e.clientY - r.top}px`);
      });
    };
    section.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      section.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div
      ref={root}
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden [--spot-x:50%] [--spot-y:20%]"
    >
      {/* Ruled ledger grid, faded out towards the edges. */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(0_0%_100%/0.06)_1px,transparent_1px),linear-gradient(to_bottom,hsl(0_0%_100%/0.06)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_70%_55%_at_50%_30%,black,transparent)]" />
      {/* Slow glows. */}
      <div className="bb-glow absolute -top-40 left-1/2 h-[36rem] w-[56rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,hsl(217_84%_53%/0.38),transparent)] blur-2xl" />
      <div
        className="bb-glow absolute -left-40 top-56 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(closest-side,hsl(222_60%_45%/0.35),transparent)] blur-2xl"
        style={{ animationDelay: "-6s" }}
      />
      <div
        className="bb-glow absolute -right-32 top-40 h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(closest-side,hsl(210_90%_60%/0.22),transparent)] blur-2xl"
        style={{ animationDelay: "-12s" }}
      />
      {/* Pointer light. */}
      <div className="absolute inset-0 bg-[radial-gradient(500px_circle_at_var(--spot-x)_var(--spot-y),hsl(217_84%_70%/0.12),transparent_60%)]" />
    </div>
  );
}
