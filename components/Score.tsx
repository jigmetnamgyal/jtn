"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { dateOf, longDate } from "@/lib/days";
import { drawScore, laneNames, SCORE_H } from "@/lib/score";
import { ping } from "@/lib/sound";

type Props = { from: number; to: number; mins: number[]; shown: number; today: number; go?: boolean; children?: ReactNode };

const REST = "Each line is a weekday with its own note. Longer notes are longer sessions.";

/** `mins[i]` belongs to day `from + i`. */
export function Score({ from, to, mins, shown, today, go }: Props) {
  const win = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState(REST);
  const [on, setOn] = useState<number | null>(null);
  const grab = useRef<[number, number] | null>(null), moved = useRef(0);
  const router = useRouter();
  const at = useCallback((d: number) => mins[d - from] ?? -1, [mins, from]);
  const [art] = useState(() => { const d = drawScore(from, to, at, shown, today); return { ...d, html: { __html: d.svg } }; });

  const center = useCallback(() => {
    const w = win.current;
    if (w) w.scrollLeft = art.center - w.clientWidth * (w.clientWidth < 700 ? 0.55 : 0.62);
  }, [art.center]);
  useEffect(center, [center]);

  const say = useCallback((d: number) => {
    const m = at(d);
    setTip(`Day ${d}, ${longDate(dateOf(d))}${m > 0 ? `, ${m} minutes` : ", missed"}`);
  }, [at]);
  useEffect(() => {
    if (on === null) return;
    const g = win.current?.querySelector(`[data-day="${on}"]`);
    g?.classList.add("on");
    const t = setTimeout(() => setOn(null), 260);
    return () => { clearTimeout(t); g?.classList.remove("on"); };
  }, [on]);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const week = () => {
      center();
      for (let j = 0; j < 7; j++) timers.push(setTimeout(() => {
        const d = shown - 6 + j;
        if (d < 1) return;
        say(d); setOn(d); ping(d, at(d));
      }, j * 300));
      timers.push(setTimeout(() => setTip(REST), 3600));
    };
    addEventListener("play-week", week);
    return () => { removeEventListener("play-week", week); timers.forEach(clearTimeout); };
  }, [shown, say, at, center]);

  const hit = (e: { target: EventTarget }) => Number((e.target as Element).closest?.("[data-day]")?.getAttribute("data-day")) || null;

  return (
    <div className="sc">
      <div className="sc-names" aria-hidden="true">{laneNames.map((l) => <span key={l.name} style={{ top: l.top }}>{l.name}</span>)}</div>
      <div
        className="sc-win" ref={win} tabIndex={0} role="region" aria-label="The days around this one, as notes"
        onMouseDown={(e) => { grab.current = [e.clientX, win.current!.scrollLeft]; moved.current = 0; e.preventDefault(); }}
        onMouseMove={(e) => { if (grab.current) { moved.current = Math.abs(e.clientX - grab.current[0]); win.current!.scrollLeft = grab.current[1] - (e.clientX - grab.current[0]); } }}
        onMouseUp={() => { grab.current = null; }} onMouseLeave={() => { grab.current = null; setTip(REST); }}
        onPointerOver={(e) => { const d = hit(e); if (d) say(d); }}
        onClick={(e) => {
          const d = hit(e);
          if (!d || moved.current > 5) return;
          say(d); setOn(d); ping(d, at(d));
          if (go && at(d) > 0 && d !== shown) setTimeout(() => router.push(`/days/${d}`), 320);
        }}
      >
        <svg width={art.width} height={SCORE_H} dangerouslySetInnerHTML={art.html} />
      </div>
      <p className="sc-tip" aria-live="polite">{tip}</p>
    </div>
  );
}

export function PlayWeek() {
  return <button className="btn" onClick={() => dispatchEvent(new Event("play-week"))}>Play this week</button>;
}
