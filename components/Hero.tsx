"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DRUM, dateOf, dayMonth, longDate, weekday } from "@/lib/days";
import { drawMachine, MACHINE_VIEW } from "@/lib/machine";
import { ping } from "@/lib/sound";

type Words = { learned: string; made: string; next: string };
type Props = {
  /** Minutes for holes 1 to 364 of this drum. -1 is still to come, 0 is missed. */
  mins: number[];
  words: Record<number, Words>;
  /** Day number of hole 1, minus one. */
  offset: number;
  year: number;
  today: number;
  /** The newest day with a pin, or 0 when the drum is empty. */
  last: number;
  intro: React.ReactNode;
  figure: { no: string; caption: string };
  summary: string;
  empty: Words & { title: string; date: string };
};

export function Hero({ mins, words, offset, year, today, last, intro, figure, summary, empty }: Props) {
  const rest = Math.max(1, last - offset);
  const now = today - offset;
  const [day, setDay] = useState(rest);
  const [playing, setPlaying] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const turn = useRef(rest);
  const drag = useRef<[number, number, number] | null>(null);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  // The first drawing comes with the page. After that it is redrawn in place, which keeps turning smooth.
  const first = useMemo(() => ({ __html: drawMachine({ mins, today: now, rest, day: rest, year }) }), [mins, now, rest, year]);

  const show = useCallback((to: number, quiet = false) => {
    const next = Math.max(1, Math.min(rest, to)), whole = Math.round(next);
    if (whole !== Math.round(turn.current)) {
      if (!quiet) ping(whole + offset, mins[whole]);
      setDay(whole);
    }
    turn.current = next;
    if (svg.current) svg.current.innerHTML = drawMachine({ mins, today: now, rest, day: next, year });
  }, [mins, now, offset, rest, year]);

  const stop = useCallback(() => { clearInterval(timer.current); setPlaying(false); }, []);
  useEffect(() => () => clearInterval(timer.current), []);

  function play() {
    if (playing) { stop(); show(rest, true); return; }
    let d = 0;
    setPlaying(true);
    timer.current = setInterval(() => { show(++d); if (d >= rest) stop(); }, 110);
  }

  const real = day + offset, w = words[real], m = mins[day], date = dateOf(real);
  const title = last ? `Day ${real}` : empty.title;
  const when = !last ? empty.date
    : real === today ? `Today, ${weekday(date)} ${dayMonth(date)}, ${m} minutes`
    : `${longDate(date)}, ${m > 0 ? `${m} minutes` : "no entry"}`;
  const say: Words = !last ? empty : w ?? { learned: "Nothing. I missed this day.", made: "Nothing.", next: "Start again tomorrow." };

  return (
    <section className="hero wrap" aria-label="The year so far">
      <div className="hero-say">{intro}</div>
      <div className="hero-box">
        <figure className="fg">
          <span className="fg-t fg-no">{figure.no}</span><figcaption className="fg-t fg-cap">[ {figure.caption} ]</figcaption><span className="fg-t fg-yr">{year}</span>
          <div className="fg-art"><div className="mach">
            <svg
              ref={svg} viewBox={MACHINE_VIEW} tabIndex={last ? 0 : -1} role="slider" aria-label="Day shown on the music box"
              aria-valuemin={1 + offset} aria-valuemax={rest + offset} aria-valuenow={real} aria-valuetext={`${title}, ${when}`}
              dangerouslySetInnerHTML={first}
              onMouseDown={(e) => e.preventDefault()}
              onPointerDown={(e) => { stop(); drag.current = [e.clientX, e.clientY, turn.current]; e.currentTarget.setPointerCapture(e.pointerId); }}
              onPointerMove={(e) => { const d = drag.current; if (d) show(d[2] + (e.clientX - d[0] - (e.clientY - d[1])) / 5); }}
              onPointerUp={() => { if (drag.current) { drag.current = null; show(Math.round(turn.current)); } }}
              onPointerCancel={() => { drag.current = null; show(Math.round(turn.current), true); }}
              onKeyDown={(e) => {
                const by = ({ ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -7, PageUp: 7, Home: -DRUM, End: DRUM } as Record<string, number>)[e.key];
                if (by) { e.preventDefault(); stop(); show(Math.round(turn.current) + by); }
              }}
            />
          </div></div>
        </figure>
        <div className="hero-acts">
          <button className="btn" disabled={!last} onClick={play}>{playing ? "Stop" : "Play the year"}</button>
          <button className="btn line" disabled={!last || day <= 1} onClick={() => { stop(); show(Math.round(turn.current) - 1); }}>Day before</button>
          <button className="btn line" disabled={!last || day >= rest} onClick={() => { stop(); show(Math.round(turn.current) + 1); }}>Day after</button>
          <p>{summary}</p>
        </div>
      </div>
      <div className="hero-day">
        <div>
          <h2 className="head">
            {w ? <Link href={`/days/${real}`}>{title}</Link> : title}
            {last > 0 && real === today && <span className="box" role="img" aria-label="Today" />}
          </h2>
          <p className="label quiet">{when}</p>
        </div>
        {(["learned", "made", "next"] as const).map((k) => say[k] && (
          <div className="en" key={k}><h3>{k}</h3><p>{say[k]}</p></div>
        ))}
      </div>
    </section>
  );
}
