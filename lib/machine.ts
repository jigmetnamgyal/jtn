import { DRUM, NOTES, row } from "./days.ts";

/** The music box, drawn as flat lines. Returns SVG, so the server and the browser draw the same thing. */

type P = [number, number];
const ink = "var(--color-blue)", paper = "var(--color-paper)", mid = "var(--color-blue-mid)";
const pale = "var(--color-blue-pale)", solid = "var(--color-blue-solid)", deep = "var(--color-blue-deep)", now = "var(--color-today)";

const TAU = 2 * Math.PI, RAD = Math.PI / 180, STEP = TAU / DRUM;
const cy = Math.cos(30 * RAD), sy = Math.sin(30 * RAD), cp = Math.cos(27 * RAD), sp = Math.sin(27 * RAD);
const R = 150, HALF = 232, AXLE = 172, CRANK = -0.55;
const VIEW = Math.atan2(sp, cy * cp);
const LANES = Array.from({ length: 7 }, (_, i) => 66 * i - 198);

const at = (x: number, y: number, z: number): P => [x * cy - z * sy, -(y * cp - (x * sy + z * cy) * sp)];
const n1 = (v: number) => v.toFixed(1);
const pt = (p: P) => `${n1(p[0])} ${n1(p[1])}`;
const poly = (ps: P[], close = true) => "M" + ps.map(pt).join("L") + (close ? "Z" : "");
const shape = (d: string, fill = "none", w = 1.2) =>
  `<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const onDrum = (x: number, a: number, r: number) => at(x, AXLE + r * Math.sin(a), r * Math.cos(a));
const arc = (x: number, r: number, a: number, b: number, n: number) =>
  Array.from({ length: n + 1 }, (_, i) => onDrum(x, a + ((b - a) * i) / n, r));
const circle = (r: number, n: number, y: number, z: number): P[] =>
  Array.from({ length: n }, (_, i) => [y + r * Math.sin((i / n) * TAU), z + r * Math.cos((i / n) * TAU)]);
const notch = (i: number) => 262 - ((NOTES[i] - 329) / 455) * 62;

function box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, w: number) {
  return (
    shape(poly([at(x0, y0, z1), at(x1, y0, z1), at(x1, y1, z1), at(x0, y1, z1)]), paper, w) +
    shape(poly([at(x1, y0, z1), at(x1, y0, z0), at(x1, y1, z0), at(x1, y1, z1)]), mid, w) +
    shape(poly([at(x0, y1, z1), at(x1, y1, z1), at(x1, y1, z0), at(x0, y1, z0)]), pale, w)
  );
}

/** A flat outline pulled out sideways from x0 to x1. */
function bar(x0: number, x1: number, side: P[], w: number, face = mid) {
  let walls = "";
  side.forEach((a, i) => {
    const b = side[(i + 1) % side.length];
    if ((b[1] - a[1]) * sp - (b[0] - a[0]) * cy * cp <= 0) return;
    walls += `<path d="${poly([at(x0, ...a), at(x1, ...a), at(x1, ...b), at(x0, ...b)])}" fill="${paper}" stroke="${paper}" stroke-width=".6"/>`;
  });
  const o = at(0, 0, 0), e = at(1, 0, 0), dx = e[0] - o[0], dy = e[1] - o[1];
  let hi = -Infinity, lo = Infinity, top = side[0], low = side[0];
  for (const s of side) {
    const q = at(0, ...s), c = q[0] * dy - q[1] * dx;
    if (c > hi) { hi = c; top = s; }
    if (c < lo) { lo = c; low = s; }
  }
  return (
    shape(poly(side.map((s) => at(x0, ...s))), paper, w) + walls +
    [top, low].map((s) => shape(poly([at(x0, ...s), at(x1, ...s)], false), "none", w)).join("") +
    shape(poly(side.map((s) => at(x1, ...s))), face, w)
  );
}

function stand(x0: number, x1: number) {
  const side: P[] = [[24, -74], [24, 74], [52, 74]];
  for (let i = 0; i <= 16; i++) side.push([AXLE + 34 * Math.sin((i / 16) * Math.PI), 34 * Math.cos((i / 16) * Math.PI)]);
  side.push([52, -74]);
  return bar(x0, x1, side, 1.4);
}

function drum(turn: number, mins: number[], today: number) {
  const a = VIEW - Math.PI / 2, b = VIEW + Math.PI / 2;
  let s = shape(poly([...arc(-HALF, R, a, b, 48), ...arc(HALF, R, b, a, 48)]), paper, 1.8);
  for (let i = 0; i < 13; i++) {
    const t = a + 50 * Math.pow(i / 13, 1.7) * RAD;
    s += shape(poly([onDrum(3 - HALF, t, R), onDrum(HALF - (i % 3) * 34, t, R)], false), "none", 0.7);
  }
  for (let i = 1; i < 7; i += 2)
    s += `<path d="${poly([...arc(66 * i - 231, R, a, b, 48), ...arc(66 * i - 165, R, b, a, 48)])}" fill="${pale}"/>`;
  for (const x of [-216, 216]) s += shape(poly(arc(x, R, a, b, 48), false), "none", 0.8);

  let front = "", back = "";
  for (let day = 1; day <= DRUM; day++) {
    const t = (turn - day) * STEP, facing = Math.cos(t - VIEW);
    if (facing < -0.22) continue;
    const x = LANES[row(day)], m = mins[day];
    if (m <= 0) {
      if (facing <= 0.06) continue;
      const hole = Array.from({ length: 14 }, (_, i) => onDrum(x + 3.6 * Math.cos((i / 14) * TAU), t + (3.6 * Math.sin((i / 14) * TAU)) / R, R));
      front += `<path d="${poly(hole)}" fill="${m === 0 ? paper : mid}"${m === 0 ? ` stroke="${ink}" stroke-width="1.1"` : ""}/>`;
      continue;
    }
    const foot = onDrum(x, t, R), head = onDrum(x, t, R + 10), isNow = day === today;
    const color = isNow ? now : m < 30 ? mid : m < 50 ? solid : deep;
    const line = `M${pt(foot)}L${pt(head)}`;
    const pin =
      `<path d="${line}" stroke="${isNow ? ink : color}" stroke-width="${isNow ? 7.4 : 3}" stroke-linecap="round"/>` +
      (isNow ? `<path d="${line}" stroke="${now}" stroke-width="4.6" stroke-linecap="round"/>` : "") +
      `<circle cx="${n1(head[0])}" cy="${n1(head[1])}" r="${isNow ? 6 : 4.4}" fill="${color}"${isNow ? ` stroke="${ink}" stroke-width="1.4"` : ""}/>`;
    if (facing < 0) back += pin; else front += pin;
  }
  s = back + s + front + shape(poly(arc(HALF, R, 0, TAU, 96)), mid, 1.8) + shape(poly(arc(HALF, 138, 0, TAU, 96)), pale, 0.8);
  for (let i = 0; i < 6; i++) {
    const t = turn * STEP + (i * Math.PI) / 3;
    s += shape(poly([...arc(HALF, 120, t - 0.36, t + 0.36, 10), ...arc(HALF, 62, t + 0.2592, t - 0.2592, 8)]), mid, 1);
  }
  return s;
}

function comb(day: number, mins: number[], today: number, year: number) {
  const T = 163, Z = 322;
  let s = box(-HALF, HALF, 24, 156, 278, 316, 1.2);
  const o = at(-210, 58, 316);
  s += `<text transform="matrix(${[cy, sy * sp, 0, cp, ...o].map((v) => v.toFixed(4)).join(" ")})" font-size="58" letter-spacing="1" fill="${paper}" stroke="${ink}" stroke-width="1.2">${year}</text>`;
  s += shape(poly([at(-HALF, 156, Z), at(HALF, 156, Z), at(HALF, T, Z), at(-HALF, T, Z)]), paper, 1.4);
  s += shape(poly([at(HALF, 156, Z), at(HALF, 156, 262), at(HALF, T, 262), at(HALF, T, Z)]), mid, 1.4);
  const edge = [at(-HALF, T, Z), at(HALF, T, Z), at(HALF, T, notch(6))];
  for (let i = 6; i >= 0; i--) {
    const x = LANES[i], z = notch(i);
    edge.push(at(x + 28, T, z), at(x + 25, T, 159), at(x - 25, T, 159), at(x - 28, T, z));
  }
  edge.push(at(-HALF, T, notch(0)));
  LANES.forEach((x, i) => {
    s += shape(poly([at(x + 25, 156, 159), at(x + 28, 156, notch(i)), at(x + 28, T, notch(i)), at(x + 25, T, 159)]), mid, 1);
  });
  s += shape(poly(edge), paper, 1.6);
  if (mins[day] > 0) {
    const x = LANES[row(day)], z = notch(row(day));
    const tooth = [at(x + 28, T, z), at(x + 25, T, 159), at(x - 25, T, 159), at(x - 28, T, z)];
    s += `<path d="${poly(tooth)}" fill="${day === today ? now : mid}"/>` + shape(poly(tooth, false), "none", 1.6);
  }
  for (const x of [-165, 0, 165]) {
    const ring = (y: number) => Array.from({ length: 28 }, (_, i) => at(x + 11 * Math.cos((i / 28) * TAU), y, 296 + 11 * Math.sin((i / 28) * TAU)));
    s += shape(poly(ring(T)), paper, 1) + shape(poly(ring(167)), paper, 1.2) + shape(poly([at(x - 7, 167, 291), at(x + 7, 167, 301)], false), "none", 1.6);
  }
  return s;
}

function crank(turn: number): [string, P] {
  const spin = turn * STEP, gear: P[] = [];
  for (let i = 0; i < 52; i++) {
    const t = (i / 52) * TAU + spin;
    gear.push([AXLE + 92 * Math.sin(t), 92 * Math.cos(t)], [AXLE + 103 * Math.sin(t + 0.012), 103 * Math.cos(t + 0.012)]);
  }
  const flat = (x: number, side: P[], fill: string, w: number) => shape(poly(side.map((p) => at(x, ...p))), fill, w);
  let s = flat(312, gear, paper, 1) + flat(326, gear, mid, 1.2) + flat(326, circle(76, 60, AXLE, 0), paper, 0.9) + bar(326, 352, circle(15, 30, AXLE, 0), 1.2);
  const t = spin + CRANK, hy = AXLE + 118 * Math.sin(t), hz = 118 * Math.cos(t), arm: P[] = [];
  for (let i = 0; i <= 12; i++) { const u = t + Math.PI / 2 + (i / 12) * Math.PI; arm.push([AXLE + 17 * Math.sin(u), 17 * Math.cos(u)]); }
  for (let i = 0; i <= 12; i++) { const u = t - Math.PI / 2 + (i / 12) * Math.PI; arm.push([hy + 13 * Math.sin(u), hz + 13 * Math.cos(u)]); }
  s += bar(352, 364, arm, 1.4, paper) + bar(364, 372, circle(8, 24, AXLE, 0), 1.1) + bar(364, 380, circle(6, 20, hy, hz), 1.1) + bar(380, 440, circle(14, 30, hy, hz), 1.4, solid);
  return [s, at(410, hy, hz)];
}

function label(to: P, bend: P, text: string[], from: P, end: boolean) {
  const size = 21, y = from[1] + 0.33 * size - (text.length - 1) * size * 0.62;
  const turn = (Math.atan2(to[1] - bend[1], to[0] - bend[0]) / Math.PI) * 180;
  return (
    `<path d="${poly([to, bend, from], false)}" fill="none" stroke="${ink}" stroke-width="1.6"/>` +
    `<path d="M0 0l-12 5v-10z" transform="translate(${pt(to)}) rotate(${n1(turn)})" fill="${ink}"/>` +
    text.map((t, i) => `<text x="${n1(from[0] + (end ? -10 : 10))}" y="${n1(y + i * size * 1.25)}" text-anchor="${end ? "end" : "start"}" font-size="${size}" fill="${ink}">${t}</text>`).join("")
  );
}

function labels(mins: number[], rest: number, handle: P) {
  const spot = (d: number, r: number) => onDrum(LANES[row(d)], (rest - d) * STEP, R + r);
  const best = (ok: (m: number) => boolean, angle: number, lane: number, pull: number) => {
    let hit: number | null = null, top = -Infinity;
    for (let d = 1; d < rest; d++) {
      const away = Math.abs((rest - d) * STEP - angle);
      if (away > 0.75 || !ok(mins[d])) continue; // only days you can see near the top
      const v = -pull * away - Math.abs(row(d) - lane);
      if (v > top) { top = v; hit = d; }
    }
    return hit;
  };
  let s = "";
  const long = best((m) => m >= 50, 1.72, 1, 3), missed = best((m) => m === 0, 1, 0, 2), any = best((m) => m > 0, 1.75, 5, 3);
  if (long) { const p = spot(long, 10); s += label(p, [p[0] - 40, p[1] - 72], ["A darker pin is", "a longer session"], [p[0] - 70, p[1] - 72], true); }
  if (missed) { const p = spot(missed, 0); s += label(p, [-368, p[1] - 34], ["An empty", "hole is a", "day I missed"], [-408, p[1] - 34], true); }
  if (any) { const p = spot(any, 10); s += label(p, [p[0] + 34, p[1] - 78], ["One pin is one day"], [p[0] + 64, p[1] - 78], false); }
  if (!long && !any) {
    const p = onDrum(LANES[2], 1.24, R), left = DRUM - (mins[rest] > 0 ? rest : 0);
    s += label(p, [p[0] - 60, p[1] - 150], [`${left} days left,`, "one hole for each"], [p[0] - 92, p[1] - 150], true);
  }
  if (any) { const p = onDrum(326, -0.55, 98); s += label(p, [396, p[1] + 62], ["52 notches, one", "for each week"], [430, p[1] + 62], false); }
  return s + label(handle, [440, handle[1] - 66], any ? ["Turn the", "crank to go", "back in time"] : ["One turn", "takes a year"], [470, handle[1] - 66], false);
}

export const MACHINE_VIEW = "-604 -462 1258 726";

/** Everything counts from 1 inside the drum. `rest` is where the drum stands when nobody turns it, `day` where it is now. */
export function drawMachine({ mins, today, rest, day, year }: { mins: number[]; today: number; rest: number; day: number; year: number }) {
  const shown = Math.round(day);
  const [handle, grip] = crank(day);
  const still = Math.abs(day - rest) < 0.01;
  return (
    box(-330, 345, 0, 24, -150, 346, 1.8) + stand(-292, -268) + bar(-268, -HALF, circle(12, 24, AXLE, 0), 1.2) +
    drum(day, mins, today) + bar(HALF, 268, circle(12, 24, AXLE, 0), 1.2) + stand(268, 290) + bar(290, 312, circle(12, 24, AXLE, 0), 1.2) +
    comb(shown, mins, today, year) + handle + (still ? `<g class="mach-labels">${labels(mins, rest, grip)}</g>` : "")
  );
}
