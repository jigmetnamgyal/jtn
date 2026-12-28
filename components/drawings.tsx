import type { ReactNode } from "react";

const blue = "var(--color-blue)", pale = "var(--color-blue-pale)", paper = "var(--color-paper)";

/** What makes each project work, drawn on its middle layer. Keyed by project id. */
export const drawings: Record<string, ReactNode> = {
  dharma: (
    <svg viewBox="0 0 108 234" aria-hidden="true">
      <circle cx="50" cy="120" r="44" strokeDasharray="3 5" />
      <path d="M50 120 26 84M50 120 74 92M50 120 40 152" />
      <g fill={blue}><circle cx="50" cy="120" r="6" /><circle cx="26" cy="84" r="3.5" /><circle cx="74" cy="92" r="3.5" /><circle cx="40" cy="152" r="3.5" /></g>
      {[[82, 40], [30, 34], [88, 176], [22, 196], [62, 208], [92, 138]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3.5" />)}
    </svg>
  ),
  nyo: (
    <svg viewBox="-24 8 216 152" aria-hidden="true">
      <path fill={pale} d="M62 22 24 44 10 74l25 14 9-13v77h80V75l9 13 25-14-14-30-38-22c-6 10-38 10-44 0z" />
      <path d="M62 22l22 28 22-28M84 50v102M44 75V62M124 75V62M97 72h18v20l-9 6-9-6z" />
    </svg>
  ),
  zhabtog: (
    <svg viewBox="-6 -50 180 270" aria-hidden="true">
      <path fill={pale} d="M14 62h12v44H14zM26 68h30c4-8 12-12 22-12s18 4 22 12h10c20 0 32 12 32 32v12h-26v-10c0-5-3-8-8-8h-8c-4 8-12 12-22 12s-18-4-22-12H26zM72 40h12v17H72zM44 28c0-4 3-7 7-7h54c4 0 7 3 7 7v5c0 4-3 7-7 7H51c-4 0-7-3-7-7zM112 112h34v10h-34z" />
      <path d="M129 132c5 7 8 11 8 15a8 8 0 0 1-16 0c0-4 3-8 8-15z" />
    </svg>
  ),
  pods: (
    <svg viewBox="-8 -50 184 270" aria-hidden="true">
      <path fill={pale} d="M52 82c0-24 14-42 32-42s32 18 32 42v18H52z" />
      <path fill={paper} d="M8 124c0-30 15-50 36-50s36 20 36 50v8c0 6-4 10-10 10H18c-6 0-10-4-10-10zM88 124c0-30 15-50 36-50s36 20 36 50v8c0 6-4 10-10 10H98c-6 0-10-4-10-10z" />
      <path d="M70 60c2 4 8 4 10 0M88 60c2 4 8 4 10 0M26 112c2 5 10 5 12 0M50 112c2 5 10 5 12 0M106 112c2 5 10 5 12 0M130 112c2 5 10 5 12 0" />
    </svg>
  ),
};
