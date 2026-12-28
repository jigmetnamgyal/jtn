import { WEEK, dateOf, row } from "./days.ts";

/** The drum unrolled into a strip of music. Lines are weekdays, bars are days, length is time. */
export const LANE_H = 29, LANE_TOP = 52, SCORE_H = 252;
const ORDER = [3, 1, 5, 2, 4, 6, 0]; // low notes at the bottom
const W = 36;
const months = new Intl.DateTimeFormat("en-GB", { month: "long", timeZone: "UTC" });

const y = (day: number) => LANE_TOP + (6 - ORDER[row(day)]) * LANE_H;
export const laneNames = WEEK.map((name, i) => ({ name, top: LANE_TOP + (6 - ORDER[i]) * LANE_H - 10 }));

/** `mins` holds [day, minutes] pairs from `from` to `to`; -1 is still to come, 0 missed. */
export function drawScore(from: number, to: number, mins: (day: number) => number, shown: number, today: number) {
  const x = (d: number) => 206 + (d - from) * W, len = (d: number) => 6 + mins(d) * 0.95;
  const width = x(to) + 60;
  let s = "";
  for (let i = 0; i < 7; i++) s += `<path d="M0 ${LANE_TOP + i * LANE_H}H${width}" stroke="var(--color-rule)"/>`;
  for (let d = from; d <= to; d++) {
    const t = dateOf(d);
    if (t.getUTCDate() !== 1) continue;
    s += `<path d="M${x(d) - 12} 24V${LANE_TOP + 6 * LANE_H + 12}" stroke="var(--color-blue)"/><text x="${x(d) - 6}" y="22" font-size="14" fill="var(--color-graphite)">${months.format(t)}</text>`;
  }
  for (let d = from; d <= to; d++) {
    const m = mins(d), at = `cx="${x(d)}" cy="${y(d)}"`;
    if (m < 0) { s += `<circle ${at} r="3" fill="var(--color-hole)"/>`; continue; }
    s += `<g data-day="${d}"><rect x="${x(d) - 8}" y="${y(d) - 14}" width="${(len(d) + 16).toFixed(1)}" height="28" fill="transparent"/>`;
    if (m === 0) s += `<circle ${at} r="4.5" fill="var(--color-paper)" stroke="var(--color-blue)" stroke-width="1.4"/>`;
    else {
      const line = `d="M${x(d)} ${y(d)}h${len(d).toFixed(1)}" stroke-linecap="round"`;
      s += `<path class="sc-n" ${line} stroke="var(--color-blue)" stroke-width="${d === today ? 13 : 8}"/>`;
      if (d === today) s += `<path ${line} stroke="var(--color-today)" stroke-width="10"/>`;
    }
    s += "</g>";
  }
  const cx = Math.round(x(shown) + (mins(shown) > 0 ? len(shown) / 2 : 0)), cy = y(shown);
  s += `<path d="M${cx + 26} ${cy - 25}C${cx - 14} ${cy - 30} ${cx - 54} ${cy - 20} ${cx - 55} ${cy + 2}c0 20 40 27 72 24 30-3 50-15 46-31-5-17-50-24-88-17" fill="none" stroke="var(--color-blue)" stroke-width="2" stroke-linecap="round"/>`;
  return { width, svg: s, center: x(shown) };
}
