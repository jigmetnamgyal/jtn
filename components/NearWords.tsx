"use client";

import { useRef, useState } from "react";

const words: [string, number, number][] = [
  ["letting go", 150, 96], ["patience", 262, 70], ["forgiveness", 236, 176], ["anger", 408, 128], ["fear", 492, 232],
  ["worry", 420, 300], ["sleep", 118, 276], ["joy", 330, 366], ["friendship", 74, 392], ["old age", 524, 360],
];
const blue = "var(--color-blue)";
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Words placed by meaning, with a dot to drag. The caption goes outside the figure, so it comes as a child. */
export function NearWords({ frame }: { frame: { no: string; year: number | string } }) {
  const [[x, y], put] = useState<[number, number]>([206, 246]);
  const down = useRef(false);
  const near = words.map((w) => ({ w, d: Math.hypot(w[1] - x, w[2] - y) })).sort((a, b) => a.d - b.d).slice(0, 3);
  const is = (w: (typeof words)[number]) => near.some((n) => n.w === w);
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    put([clamp(((e.clientX - b.left) / b.width) * 620, 20, 600), clamp(((e.clientY - b.top) / b.height) * 420, 20, 400)]);
  };
  return (
    <div>
      <figure className="fg">
        <span className="fg-t fg-no">{frame.no}</span><figcaption className="fg-t fg-cap">[ Words by meaning ]</figcaption><span className="fg-t fg-yr">{frame.year}</span>
        <div className="fg-art">
          <svg
            className="near" viewBox="0 0 620 420" tabIndex={0} role="application" aria-label="Words placed by meaning. Move the dot with the arrow keys."
            onPointerDown={(e) => { down.current = true; e.currentTarget.setPointerCapture(e.pointerId); move(e); }}
            onPointerMove={(e) => { if (down.current) move(e); }}
            onPointerUp={() => { down.current = false; }} onPointerCancel={() => { down.current = false; }}
            onKeyDown={(e) => {
              const by = ({ ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] } as Record<string, number[]>)[e.key];
              if (by) { e.preventDefault(); put([clamp(x + by[0], 20, 600), clamp(y + by[1], 20, 400)]); }
            }}
          >
            <circle cx={x} cy={y} r={near[2].d} fill="none" stroke="var(--color-hole)" />
            {near.map(({ w }) => <path key={w[0]} d={`M${x} ${y}L${w[1]} ${w[2]}`} stroke={blue} strokeWidth="1.4" />)}
            {words.map((w) => (
              <g key={w[0]}>
                <circle cx={w[1]} cy={w[2]} r="5" fill={is(w) ? blue : "var(--color-paper)"} stroke={blue} strokeWidth="1.4" />
                <text x={w[1]} y={w[2] - 14} textAnchor="middle" fontSize="17" fill={blue}>{w[0]}</text>
              </g>
            ))}
            <circle cx={x} cy={y} r="13" fill={blue} />
            <text x={x} y={y + 39} textAnchor="middle" fontSize="17" fill={blue} paintOrder="stroke" stroke="var(--color-paper)" strokeWidth="7">your words</text>
          </svg>
        </div>
      </figure>
      <p className="label quiet" style={{ marginTop: 16 }}>Drag the dot. Closest in meaning: <span className="blue" aria-live="polite">{near.map((n) => n.w[0]).join(", ")}</span></p>
    </div>
  );
}
