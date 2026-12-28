import { NOTES, row } from "./days.ts";

let ctx: AudioContext | undefined;

/** One tooth of the comb. Longer sessions ring a little louder. */
export function ping(day: number, mins: number, wait = 0) {
  if (mins <= 0) return;
  try {
    ctx ??= new AudioContext();
    const t = ctx.currentTime + wait;
    for (const [i, h] of [1, 2.76].entries()) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = NOTES[row(day)] * h;
      g.gain.setValueAtTime((i ? 0.03 : 0.12) * (0.5 + mins / 120), t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (i ? 0.35 : 1.3));
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 1.4);
    }
  } catch { /* no sound is fine */ }
}
