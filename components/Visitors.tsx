"use client";

import { useState } from "react";
import world from "@/data/world.json";

type Country = { code: string; name: string; n: number };
const people = (n: number) => `${n.toLocaleString("en-GB")} ${n === 1 ? "person" : "people"}`;

/** Three steps of one blue: from 1, from a twentieth of the busiest country, and from a third of it. */
export function steps(max: number) {
  const b = Math.max(2, Math.ceil(max / 20)), c = Math.max(b + 1, Math.ceil(max / 3));
  return [1, b, c].filter((n) => n <= Math.max(1, max));
}
const level = (n: number, max: number) => steps(max).filter((s) => n >= s).length;

export function MapKey({ max }: { max: number }) {
  const s = steps(max), shades = ["mid", "solid", "deep"];
  return (
    <p className="map-key label quiet">
      {s.map((from, i) => <span key={from} style={{ "--k": `var(--color-blue-${shades[i]})` } as React.CSSProperties}>{i === s.length - 1 ? `${from} or more` : s[i + 1] - 1 === from ? from : `${from} to ${s[i + 1] - 1}`}</span>)}
    </p>
  );
}

export function WorldMap({ countries }: { countries: Country[] }) {
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null);
  const by = new Map(countries.map((c) => [c.code, c]));
  const max = countries[0]?.n ?? 0;
  return (
    <div className="map" onPointerLeave={() => setTip(null)}>
      <svg
        viewBox={`0 0 ${world.w} ${world.h}`} role="img" aria-label={`Map of where visitors came from. ${countries.slice(0, 5).map((c) => `${c.name}, ${people(c.n)}`).join(". ")}`}
        onPointerMove={(e) => {
          const c = by.get((e.target as SVGElement).dataset?.n ?? "");
          if (!c) return setTip(null);
          const b = e.currentTarget.parentElement!.getBoundingClientRect();
          setTip({ x: Math.max(90, Math.min(b.width - 90, e.clientX - b.left)), y: e.clientY - b.top, text: `${c.name}, ${people(c.n)}` });
        }}
      >
        {Object.entries(world.paths).map(([code, d]) => {
          const c = by.get(code);
          return <path key={code} d={d} {...(c && { "data-n": code, "data-l": level(c.n, max) })} pointerEvents={c ? "bounding-box" as never : "none"} />;
        })}
      </svg>
      {tip && <span className="tip label blue" style={{ left: tip.x, top: tip.y }}>{tip.text}</span>}
    </div>
  );
}

const short = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

export function DayBars({ days }: { days: { date: string; n: number }[] }) {
  const [on, setOn] = useState<number | null>(null);
  const top = Math.max(4, ...days.map((d) => d.n)), W = 764, H = 200, step = W / days.length;
  const label = (i: number) => short.format(new Date(days[i].date));
  const i = on ?? days.length - 1;
  return (
    <div className="bars">
      <p className="label blue" aria-live="polite">{label(i)}, {people(days[i].n)}</p>
      <svg viewBox={`0 0 ${W} ${H + 2}`} role="img" aria-label={`People per day for ${days.length} days. Busiest day, ${top}.`} onPointerLeave={() => setOn(null)}>
        <path d={`M0 ${H}H${W}`} stroke="var(--color-blue)" strokeWidth="1.5" />
        {days.map((d, k) => {
          const x = step * (k + 0.5), h = (d.n / top) * (H - 10);
          return (
            <g key={d.date} onPointerEnter={() => setOn(k)}>
              <rect x={step * k} y="0" width={step} height={H} fill="transparent" />
              {d.n > 0 && <path className="bar" d={`M${x} ${H}V${(H - h).toFixed(1)}`} stroke={k === i ? "var(--color-blue-deep)" : "var(--color-blue)"} strokeWidth="7" />}
            </g>
          );
        })}
      </svg>
      <p className="label quiet bars-x"><span>{label(0)}</span><span>{label(days.length - 1)}</span></p>
    </div>
  );
}
