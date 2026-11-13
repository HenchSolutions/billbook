/**
 * Illustrated chapters of one day at Sharma Traders (sample business), drawn as line art:
 * 2px rounded ink, flat paper fills, Counter Blue for BillBook's part, one marigold accent
 * for the shop's own warmth. Decorative (the section text carries the meaning).
 */

const MARIGOLD = "fill-amber-400";
const SKIN = "fill-[hsl(28_55%_68%)]";

/** 1:00 pm: Mehta Hardware buys two steel utensil sets; the bill prints on the counter. */
export function CounterScene() {
  return (
    <svg viewBox="0 0 360 230" aria-hidden className="h-auto w-full overflow-visible">
      {/* Hanging lamp. */}
      <g className="bb-swing" style={{ transformOrigin: "180px 0px" }}>
        <line
          x1="180"
          y1="0"
          x2="180"
          y2="26"
          className="stroke-primary-foreground/50"
          strokeWidth={2}
        />
        <path
          d="M164 26 h32 l-6 14 h-20 z"
          className="fill-amber-300 stroke-primary-foreground/70"
          strokeWidth={2}
          strokeLinejoin="round"
        />
        <ellipse cx="180" cy="56" rx="46" ry="12" className="fill-amber-300/10" />
      </g>

      {/* Shelf of stock behind the counter. */}
      <line
        x1="24"
        y1="70"
        x2="130"
        y2="70"
        className="stroke-primary-foreground/40"
        strokeWidth={2}
      />
      {[30, 58, 86].map((x, i) => (
        <rect
          key={x}
          x={x}
          y={48}
          width="22"
          height="22"
          rx="2"
          className={i === 1 ? "fill-accent/70" : "fill-primary-foreground/15"}
        />
      ))}

      {/* Shopkeeper. */}
      <g className="bb-float">
        <circle cx="86" cy="98" r="14" className={SKIN} />
        <path
          d="M74 92 q12 -12 24 0"
          className="fill-none stroke-[hsl(222_47%_12%)]"
          strokeWidth={5}
          strokeLinecap="round"
        />
        <rect x="62" y="114" width="48" height="44" rx="14" className="fill-accent" />
        <path
          d="M106 128 q16 4 28 14"
          className="fill-none stroke-accent"
          strokeWidth={9}
          strokeLinecap="round"
        />
      </g>

      {/* Customer with a marigold kurta and a shopping bag. */}
      <g className="bb-float" style={{ animationDelay: "800ms" }}>
        <circle cx="284" cy="94" r="14" className={SKIN} />
        <path
          d="M271 90 q13 -14 26 0"
          className="fill-none stroke-[hsl(222_47%_12%)]"
          strokeWidth={5}
          strokeLinecap="round"
        />
        <rect x="260" y="110" width="48" height="48" rx="14" className={MARIGOLD} />
        <path d="M314 124 v18" className="stroke-primary-foreground/70" strokeWidth={2} />
        <rect
          x="306"
          y="140"
          width="22"
          height="20"
          rx="3"
          className="fill-primary-foreground/90"
        />
      </g>

      {/* Order bubble. */}
      <g className="bb-bubble" style={{ transformOrigin: "250px 60px" }}>
        <rect x="180" y="34" width="132" height="34" rx="10" className="fill-primary-foreground" />
        <path d="M268 68 l8 10 l2 -10 z" className="fill-primary-foreground" />
        <text x="192" y="56" className="fill-primary font-sans text-[11px] font-medium">
          Steel utensil set × 2
        </text>
      </g>

      {/* The bill rising off the counter. */}
      <g className="bb-print">
        <path
          d="M150 92 h64 v62 l-6 -4 l-6 4 l-6 -4 l-6 4 l-6 -4 l-6 4 l-6 -4 l-6 4 l-6 -4 l-6 4 z"
          className="fill-primary-foreground stroke-primary-foreground"
          strokeWidth={1}
          strokeLinejoin="round"
        />
        <line x1="160" y1="106" x2="204" y2="106" className="stroke-primary/25" strokeWidth={2} />
        <line x1="160" y1="116" x2="194" y2="116" className="stroke-primary/25" strokeWidth={2} />
        <text x="160" y="138" className="fill-accent font-mono text-[11px] font-bold">
          ₹3,360
        </text>
      </g>

      {/* Counter. */}
      <rect x="16" y="154" width="328" height="12" rx="3" className="fill-primary-foreground/80" />
      <rect
        x="28"
        y="166"
        width="304"
        height="52"
        className="fill-primary-foreground/[0.06] stroke-primary-foreground/40"
        strokeWidth={2}
      />
      <text
        x="128"
        y="198"
        className="fill-primary-foreground/60 font-sans text-[12px] font-semibold tracking-wide"
      >
        Sharma Traders
      </text>
    </svg>
  );
}

const STATES: { code: string; name: string; x: number; y: number }[] = [
  { code: "07", name: "DL", x: 150, y: 46 },
  { code: "24", name: "GJ", x: 50, y: 126 },
  { code: "19", name: "WB", x: 262, y: 116 },
  { code: "29", name: "KA", x: 132, y: 228 },
  { code: "33", name: "TN", x: 214, y: 244 },
];
const HOME = { x: 104, y: 166 };

/** 6:30 pm: orders from other states go out with IGST; the shop's own state keeps CGST + SGST. */
export function StatesScene() {
  return (
    <svg viewBox="0 0 310 290" aria-hidden className="h-auto w-full overflow-visible">
      <defs>
        <linearGradient id="bb-igst" x1="0" x2="1">
          <stop offset="0" stopColor="hsl(43 96% 56%)" stopOpacity="0" />
          <stop offset="0.5" stopColor="hsl(43 96% 64%)" />
          <stop offset="1" stopColor="hsl(43 96% 56%)" stopOpacity="0" />
        </linearGradient>
      </defs>

      {STATES.map((s, i) => {
        const mx = (HOME.x + s.x) / 2 + (s.y < HOME.y ? -30 : 30);
        const my = Math.min(HOME.y, s.y) - 30;
        const d = `M ${HOME.x} ${HOME.y} Q ${mx} ${my} ${s.x} ${s.y}`;
        return (
          <g key={s.code}>
            <path
              d={d}
              fill="none"
              className="stroke-primary-foreground/15"
              strokeWidth={1.5}
              strokeDasharray="3 5"
            />
            <path
              d={d}
              fill="none"
              stroke="url(#bb-igst)"
              strokeWidth={2.5}
              strokeLinecap="round"
              pathLength={100}
              className="bb-beam"
              style={{ animationDelay: `${i * 0.5}s` }}
            />
            <circle
              cx={s.x}
              cy={s.y}
              r="20"
              className="bb-ping fill-amber-400/20"
              style={{ animationDelay: `${i * 0.5 + 1.2}s` }}
            />
            <circle
              cx={s.x}
              cy={s.y}
              r="17"
              className="fill-[hsl(222_47%_16%)] stroke-amber-400/70"
              strokeWidth={1.5}
            />
            <text
              x={s.x}
              y={s.y - 1}
              textAnchor="middle"
              className="fill-primary-foreground font-mono text-[10px] font-semibold"
            >
              {s.code}
            </text>
            <text
              x={s.x}
              y={s.y + 10}
              textAnchor="middle"
              className="fill-primary-foreground/60 font-mono text-[8px]"
            >
              {s.name}
            </text>
          </g>
        );
      })}

      {/* Home state: CGST + SGST stay in a loop at Maharashtra. */}
      <circle
        cx={HOME.x}
        cy={HOME.y}
        r="34"
        className="bb-spin fill-none stroke-accent"
        strokeWidth={2}
        strokeDasharray="6 6"
        style={{ transformOrigin: `${HOME.x}px ${HOME.y}px` }}
      />
      <circle cx={HOME.x} cy={HOME.y} r="24" className="fill-accent" />
      <text
        x={HOME.x}
        y={HOME.y - 1}
        textAnchor="middle"
        className="fill-white font-mono text-[12px] font-bold"
      >
        27
      </text>
      <text
        x={HOME.x}
        y={HOME.y + 11}
        textAnchor="middle"
        className="fill-white/80 font-mono text-[8px]"
      >
        MH
      </text>

      <g>
        <rect
          x="6"
          y="206"
          width="94"
          height="22"
          rx="11"
          className="fill-accent/20 stroke-accent/60"
          strokeWidth={1}
        />
        <text
          x="53"
          y="221"
          textAnchor="middle"
          className="fill-primary-foreground font-mono text-[10px]"
        >
          CGST + SGST
        </text>
        <rect
          x="200"
          y="166"
          width="54"
          height="22"
          rx="11"
          className="fill-amber-400/15 stroke-amber-400/60"
          strokeWidth={1}
        />
        <text x="227" y="181" textAnchor="middle" className="fill-amber-200 font-mono text-[10px]">
          IGST
        </text>
      </g>
    </svg>
  );
}

const CHAT: { me: boolean; text: string }[] = [
  { me: true, text: "Registers for my CA?" },
  { me: false, text: "CSV, PDF or Excel." },
  { me: true, text: "And GST summary?" },
  { me: false, text: "Exports as HTML." },
];

/** 7:30 pm: questions over chai. */
export function HelpScene() {
  return (
    <svg viewBox="0 0 300 260" aria-hidden className="h-auto w-full overflow-visible">
      {/* Phone. */}
      <rect
        x="20"
        y="6"
        width="170"
        height="248"
        rx="22"
        className="fill-card stroke-primary"
        strokeWidth={2}
      />
      <rect x="84" y="16" width="42" height="6" rx="3" className="fill-primary/20" />
      {CHAT.map((m, i) => {
        const y = 40 + i * 48;
        const w = Math.min(148, m.text.length * 6.2 + 22);
        const x = m.me ? 176 - w : 34;
        return (
          <g key={m.text} className="bb-chat" style={{ animationDelay: `${i * 1.2}s` }}>
            <rect
              x={x}
              y={y}
              width={w}
              height="30"
              rx="12"
              className={m.me ? "fill-muted" : "fill-accent"}
            />
            <text
              x={x + 10}
              y={y + 19}
              className={`${m.me ? "fill-foreground" : "fill-white"} font-sans text-[10px] font-medium`}
            >
              {m.text}
            </text>
          </g>
        );
      })}

      {/* Chai with steam. */}
      {[222, 236, 250].map((x, i) => (
        <path
          key={x}
          d={`M${x} 176 q-6 -10 0 -20 q6 -10 0 -20`}
          className="bb-steam fill-none stroke-muted-foreground/50"
          strokeWidth={2}
          strokeLinecap="round"
          style={{ animationDelay: `${i * 0.6}s` }}
        />
      ))}
      <path
        d="M206 184 h60 l-6 52 a10 10 0 0 1 -10 8 h-28 a10 10 0 0 1 -10 -8 z"
        className="fill-amber-100 stroke-primary"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <path
        d="M266 196 q18 2 14 18 q-4 12 -18 10"
        className="fill-none stroke-primary"
        strokeWidth={2}
      />
      <rect x="206" y="184" width="60" height="10" className="fill-amber-700/70" />
      <ellipse cx="236" cy="250" rx="44" ry="6" className="fill-primary/5" />
    </svg>
  );
}

/** 9:00 pm: the shutter comes down on a shop whose books already balance. */
export function NightShopScene() {
  return (
    <svg viewBox="0 0 360 200" aria-hidden className="h-auto w-full overflow-visible">
      {/* Moon and stars. */}
      <circle cx="318" cy="30" r="16" className="fill-amber-100" />
      <circle cx="326" cy="24" r="14" className="fill-[hsl(222_47%_10%)]" />
      {[
        [40, 22],
        [92, 40],
        [252, 18],
        [200, 46],
      ].map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r="1.6"
          className="bb-twinkle fill-primary-foreground"
          style={{ animationDelay: `${i * 0.7}s` }}
        />
      ))}

      {/* Shop front. */}
      <rect
        x="70"
        y="64"
        width="220"
        height="130"
        className="fill-primary-foreground/[0.05] stroke-primary-foreground/50"
        strokeWidth={2}
      />
      <rect x="62" y="56" width="236" height="26" rx="4" className="fill-primary-foreground/90" />
      <text
        x="180"
        y="74"
        textAnchor="middle"
        className="fill-primary font-sans text-[13px] font-bold"
      >
        Sharma Traders
      </text>
      {/* Awning. */}
      {Array.from({ length: 11 }, (_, i) => (
        <path
          key={i}
          d={`M${70 + i * 20} 82 h20 l-2 14 h-16 z`}
          className={i % 2 ? "fill-accent" : "fill-primary-foreground/80"}
        />
      ))}

      {/* Warm light inside, behind the shutter. */}
      <rect x="86" y="100" width="188" height="94" className="fill-amber-300/30" />
      <g className="bb-shutter">
        <rect x="86" y="100" width="188" height="94" className="fill-[hsl(222_30%_42%)]" />
        {Array.from({ length: 9 }, (_, i) => (
          <line
            key={i}
            x1="86"
            x2="274"
            y1={108 + i * 10}
            y2={108 + i * 10}
            className="stroke-[hsl(222_30%_30%)]"
            strokeWidth={2}
          />
        ))}
        <rect x="170" y="182" width="20" height="6" rx="2" className="fill-amber-400" />
      </g>

      {/* Books balanced tag. */}
      <g className="bb-float">
        <rect x="236" y="138" width="104" height="30" rx="15" className="fill-accent" />
        <path
          d="M250 153 l5 5 l9 -10"
          className="fill-none stroke-white"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text x="272" y="158" className="fill-white font-sans text-[11px] font-semibold">
          Balanced
        </text>
      </g>
      <line
        x1="20"
        y1="194"
        x2="340"
        y2="194"
        className="stroke-primary-foreground/30"
        strokeWidth={2}
      />
    </svg>
  );
}
