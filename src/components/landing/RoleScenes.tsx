/**
 * Line-art scenes for the roles switch: what each person's day looks like with BillBook.
 * Navy ink on bill paper, Counter Blue for the one thing that matters in each scene.
 * Decorative (the tab text says the same thing), so hidden from assistive tech.
 */

const ink = "stroke-primary";
const paper = "fill-card";

function OwnerScene() {
  return (
    <>
      {/* Open ledger: balances stay current. */}
      <g className="bb-float" style={{ animationDelay: "0ms" }}>
        <path
          d="M40 120 h86 v92 h-86 z M126 120 h86 v92 h-86 z"
          className={`${paper} ${ink}`}
          strokeWidth={2}
        />
        <line x1="126" y1="120" x2="126" y2="212" className={ink} strokeWidth={2} />
        {[136, 150, 164, 178].map((y) => (
          <g key={y}>
            <line x1="52" y1={y} x2="112" y2={y} className="stroke-border" strokeWidth={2} />
            <line x1="138" y1={y} x2="186" y2={y} className="stroke-border" strokeWidth={2} />
          </g>
        ))}
        <text x="138" y="200" className="fill-accent font-mono text-[13px] font-semibold">
          ₹24,720
        </text>
      </g>
      {/* Collections rising. */}
      <g>
        <rect
          x="236"
          y="40"
          width="96"
          height="78"
          rx="6"
          className={`${paper} ${ink}`}
          strokeWidth={2}
        />
        {[
          [252, 20, "fill-muted-foreground/40"],
          [270, 32, "fill-muted-foreground/40"],
          [288, 26, "fill-muted-foreground/40"],
          [306, 46, "fill-accent"],
        ].map(([x, hgt, cls], i) => (
          <rect
            key={i}
            x={x as number}
            y={106 - (hgt as number)}
            width="12"
            height={hgt as number}
            rx="2"
            className={`bb-bar ${cls as string}`}
            style={{ animationDelay: `${i * 140}ms` }}
          />
        ))}
      </g>
      {/* Reminder bell. */}
      <g className="bb-swing" style={{ transformOrigin: "84px 40px" }}>
        <path
          d="M84 40 c-16 0 -22 12 -22 26 v10 l-6 8 h56 l-6 -8 v-10 c0 -14 -6 -26 -22 -26 z"
          className={`${paper} ${ink}`}
          strokeWidth={2}
          strokeLinejoin="round"
        />
        <circle cx="84" cy="90" r="5" className="fill-primary" />
      </g>
      <circle cx="104" cy="46" r="10" className="fill-accent" />
      <text x="99.5" y="50.5" className="fill-white font-mono text-[11px] font-bold">
        ₹
      </text>
      {/* Low-stock box. */}
      <g className="bb-float" style={{ animationDelay: "600ms" }}>
        <path
          d="M248 156 l36 -14 l36 14 v40 l-36 14 l-36 -14 z"
          className={`${paper} ${ink}`}
          strokeWidth={2}
          strokeLinejoin="round"
        />
        <path
          d="M248 156 l36 14 l36 -14 M284 170 v40"
          className={ink}
          strokeWidth={2}
          fill="none"
        />
        <rect x="300" y="132" width="30" height="18" rx="9" className="fill-accent" />
        <text x="310" y="145" className="fill-white font-mono text-[12px] font-bold">
          !
        </text>
      </g>
    </>
  );
}

function CounterScene() {
  return (
    <>
      {/* The bill coming off the counter printer. */}
      <g className="bb-print">
        <path
          d="M78 54 h84 v84 l-7 -5 l-7 5 l-7 -5 l-7 5 l-7 -5 l-7 5 l-7 -5 l-7 5 l-7 -5 l-7 5 l-7 -5 z"
          className={`${paper} ${ink}`}
          strokeWidth={2}
          strokeLinejoin="round"
        />
        {[70, 82, 94].map((y) => (
          <line key={y} x1="90" y1={y} x2="150" y2={y} className="stroke-border" strokeWidth={2} />
        ))}
        <text x="90" y="120" className="fill-accent font-mono text-[13px] font-semibold">
          ₹3,360
        </text>
      </g>
      <rect x="62" y="128" width="116" height="40" rx="8" className="fill-primary" />
      <rect x="74" y="136" width="92" height="6" rx="3" className="fill-[hsl(222_47%_12%)]" />
      <circle cx="160" cy="156" r="4" className="fill-accent" />
      {/* Stock boxes picked while billing. */}
      {[
        [222, 132],
        [270, 132],
        [246, 92],
      ].map(([x, y], i) => (
        <g key={i} className="bb-float" style={{ animationDelay: `${i * 300}ms` }}>
          <rect
            x={x}
            y={y}
            width="44"
            height="38"
            rx="3"
            className={`${paper} ${ink}`}
            strokeWidth={2}
          />
          <line
            x1={(x as number) + 22}
            y1={y}
            x2={(x as number) + 22}
            y2={(y as number) + 12}
            className="stroke-accent"
            strokeWidth={3}
          />
        </g>
      ))}
      {/* The counter itself. */}
      <rect x="20" y="168" width="320" height="10" rx="3" className="fill-primary" />
      <rect
        x="32"
        y="178"
        width="296"
        height="40"
        className="fill-primary/10 stroke-primary"
        strokeWidth={2}
      />
    </>
  );
}

function AccountantScene() {
  return (
    <>
      {/* Registers that already add up. */}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect
            x={46 + i * 6}
            y={184 - i * 26}
            width="128"
            height="24"
            rx="3"
            className={`${i === 2 ? "fill-accent" : paper} ${ink}`}
            strokeWidth={2}
          />
          <line
            x1={66 + i * 6}
            y1={190 - i * 26}
            x2={66 + i * 6}
            y2={202 - i * 26}
            className={i === 2 ? "stroke-white" : ink}
            strokeWidth={2}
          />
        </g>
      ))}
      {/* GST stamp coming down on the summary. */}
      <g className="bb-stamp" style={{ transformOrigin: "118px 76px" }}>
        <circle
          cx="118"
          cy="76"
          r="34"
          className={`${paper} stroke-accent`}
          strokeWidth={3}
          strokeDasharray="5 4"
        />
        <text x="96" y="82" className="fill-accent font-mono text-[17px] font-bold">
          GST
        </text>
      </g>
      {/* Calculator. */}
      <g className="bb-float" style={{ animationDelay: "400ms" }}>
        <rect
          x="226"
          y="70"
          width="84"
          height="132"
          rx="10"
          className={`${paper} ${ink}`}
          strokeWidth={2}
        />
        <rect x="238" y="82" width="60" height="26" rx="4" className="fill-primary" />
        <text x="246" y="100" className="fill-white font-mono text-[12px] font-semibold">
          18%
        </text>
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => (
            <rect
              key={`${r}-${c}`}
              x={240 + c * 20}
              y={120 + r * 24}
              width="14"
              height="16"
              rx="3"
              className={r === 2 && c === 2 ? "fill-accent" : "fill-muted"}
            />
          )),
        )}
      </g>
    </>
  );
}

const SCENES = [OwnerScene, CounterScene, AccountantScene];

export function RoleScene({ index }: { index: number }) {
  const Scene = SCENES[index] ?? OwnerScene;
  return (
    <svg viewBox="0 0 360 230" aria-hidden className="h-auto w-full max-w-[22rem] overflow-visible">
      <ellipse cx="180" cy="222" rx="150" ry="8" className="fill-primary/5" />
      <Scene />
    </svg>
  );
}
