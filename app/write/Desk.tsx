"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { noteName, plural } from "@/lib/days";
import type { Draft } from "@/lib/entries";
import { ping } from "@/lib/sound";
import { keep, publish, upload } from "./actions";

type Props = {
  day: number; isToday: boolean; date: string; published: boolean; saved: Draft | null; week: { name: string; mins: number }[];
  ask: { text: string; when: string } | null; projects: { id: string; name: string }[]; serverNow: number; unfinished: number | null;
};
type State = "start" | "writing" | "published";
const MAX = 180;
const LOOP = "M84 5C58 1 12 5 6 22c-5 17 30 23 60 22 30-1 52-10 49-24C112 7 70 2 34 9";
const empty: Draft = { learned: "", made: "", next: "", project: null, mins: 0, running: false, at: 0 };
const cap = (n: number) => Math.max(0, Math.min(MAX, n));

export function Desk({ day, isToday, date, published, saved, week, ask, projects, serverNow, unfinished }: Props) {
  // A clock left running on the laptop is still right when the page opens on the phone.
  const [d, setD] = useState<Draft>(() => saved ? { ...saved, mins: saved.running ? cap(saved.mins + (serverNow - saved.at) / 60_000) : saved.mins } : empty);
  const [state, setState] = useState<State>(!saved ? "start" : published && isToday ? "published" : "writing");
  const [live, setLive] = useState(published);
  const [note, setNote] = useState("");
  const [days, setDays] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [drop, setDrop] = useState(false);
  const [preview, setPreview] = useState(saved?.photo ? `/api/photo/${day}?v=${saved.photo}` : "");
  const now = useRef(d), dirty = useRef(false), saving = useRef<Promise<void>>(undefined), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const first = useRef<HTMLTextAreaElement>(null), done = useRef<HTMLHeadingElement>(null);

  const save = useCallback(async () => {
    clearTimeout(timer.current);
    if (!dirty.current) return;
    dirty.current = false;
    setNote("Saving");
    try { await (saving.current = keep(day, now.current)); setNote(dirty.current ? "Saving" : "Draft saved."); }
    catch { dirty.current = true; setNote("Not saved. Trying again."); timer.current = setTimeout(save, 5000); }
  }, [day]);

  const set = useCallback((part: Partial<Draft>, wait = 800) => {
    now.current = { ...now.current, ...part };
    setD(now.current);
    dirty.current = true;
    clearTimeout(timer.current);
    timer.current = setTimeout(save, wait);
  }, [save]);

  useEffect(() => {
    if (!d.running) return;
    let last = Date.now();
    const t = setInterval(() => {
      const n = Date.now();
      now.current = { ...now.current, mins: cap(now.current.mins + (n - last) / 60_000) };
      last = n;
      setD(now.current);
    }, 1000);
    return () => clearInterval(t);
  }, [d.running]);

  useEffect(() => {
    const leave = (e: BeforeUnloadEvent) => { if (dirty.current) { save(); e.preventDefault(); } };
    const hide = () => { if (document.hidden) save(); };
    addEventListener("beforeunload", leave);
    document.addEventListener("visibilitychange", hide);
    return () => { removeEventListener("beforeunload", leave); document.removeEventListener("visibilitychange", hide); clearTimeout(timer.current); };
  }, [save]);

  function begin(part: Partial<Draft>) {
    set(part, 0);
    setState("writing");
    requestAnimationFrame(() => first.current?.focus());
  }

  async function send() {
    setBusy(true);
    set({ running: false });
    clearTimeout(timer.current);
    dirty.current = false;
    await saving.current?.catch(() => {}); // a save still on its way must not land after this
    try {
      const r = await publish(day, now.current);
      setDays(r.days); setLive(true); setNote(""); setState("published"); setDrop(true);
      ping(day, Math.max(1, now.current.mins), 0.32);
      requestAnimationFrame(() => done.current?.focus({ preventScroll: true }));
    } catch { dirty.current = true; setNote("Not published. Check your connection and press it again."); }
    setBusy(false);
  }

  async function photo(file: File | undefined) {
    if (!file) return;
    try {
      const small = await shrink(file);
      setNote("Saving the photo");
      const id = await upload(day, small);
      setPreview(`data:image/jpeg;base64,${small}`);
      set({ photo: id }, 0);
    } catch { setNote("That photo did not work. Try another one."); }
  }

  const ready = d.learned.trim().length > 0;
  return (
    <div className="wd" data-state={state}>
      <div className="wd-left">
        <div className="wd-day head"><span>Day {day}</span>{isToday && <span className="box" role="img" aria-label="Today" />}<span className="label quiet">{date}</span></div>

        {state === "start" && (
          <section className="wd-start" aria-label="Start">
            <h1 className="wd-h1">{ask ? `“${ask.text}”` : day === 1 ? "The drum is empty. Put the first pin in." : "What will you learn tonight?"}</h1>
            <p className="wd-p">{ask ? `You left this for yourself ${ask.when}. Do it, or do something else.` : "Start the clock, learn one thing, and write it down here."}</p>
            <div className="wd-acts">
              <button className="btn" onClick={() => begin({ mins: 0, running: true })}>Start the clock</button>
              <button className="btn line" onClick={() => begin({ mins: 30, running: false })}>I already did it</button>
            </div>
            {unfinished && <p className="wd-p">Day {unfinished} has a draft you did not publish. <a href={`/write?day=${unfinished}`}>Finish it today</a>, or it stays an empty hole.</p>}
          </section>
        )}

        {state === "writing" && (
          <section className="wd-write" aria-label="Write">
            {ask && <p className="quiet">{ask.when === "last night" ? "Last night" : `O${ask.when.slice(1)}`} you wrote: “{ask.text}”</p>}
            <Field label="Learned" hint="The first line becomes the title." value={d.learned} onChange={(learned) => set({ learned })} ref={first} />
            <Field label="Made" hint="Anything counts, even if it broke." value={d.made} onChange={(made) => set({ made })} />
            <div className="wd-with wd-in">
              <fieldset>
                <legend>For which project?</legend>
                {[...projects, { id: null, name: "Something new" }].map((p) => (
                  <label className="wd-pick" key={p.name}>
                    <input type="radio" name="project" checked={d.project === p.id} onChange={() => set({ project: p.id })} />
                    <span>{p.name}</span>
                    <svg viewBox="0 0 120 48" preserveAspectRatio="none" aria-hidden="true"><path vectorEffect="non-scaling-stroke" d={LOOP} /></svg>
                  </label>
                ))}
              </fieldset>
              <div>
                <label className="wd-photo label">
                  <input type="file" accept="image/*" onChange={(e) => { photo(e.target.files?.[0]); e.target.value = ""; }} />
                  <span className="wd-print">{preview ? <img src={preview} alt="" /> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16" /></svg>}</span>
                  <span>{preview ? "Change it" : "Add a photo"}</span>
                </label>
                {preview && <button className="wd-off label quiet" onClick={() => { setPreview(""); set({ photo: undefined }); }}>Take it off</button>}
              </div>
            </div>
            <Field label="Next" hint="You will see this first tomorrow." value={d.next} onChange={(next) => set({ next })} />
            <div className="wd-in">
              <div className="wd-acts" style={{ marginTop: 0 }}>
                <button className="btn" disabled={!ready || busy} onClick={send}>{live ? "Publish the change" : `Publish day ${day}`}</button>
                <p className="quiet" aria-live="polite" style={{ marginLeft: 8 }}>{ready ? note : "One line under Learned is enough to publish."}</p>
              </div>
              <p className="hint" style={{ marginTop: 18 }}>Put *stars* around a few words in the title or in Next, and the pen marks them.</p>
            </div>
          </section>
        )}

        {state === "published" && (
          <section className="wd-done" aria-label="Published">
            <h1 className="wd-h1" tabIndex={-1} ref={done}>Day {day} is on the drum.</h1>
            <p className="wd-p">It plays {noteName(day)}.{days ? ` That makes ${plural(days, "day")} so far.` : ""}</p>
            <div className="wd-acts">
              <Link className="btn" href={`/days/${day}`}>See the page</Link>
              <button className="btn line" onClick={() => { setDrop(false); setState("writing"); requestAnimationFrame(() => first.current?.focus()); }}>Change it</button>
            </div>
            {isToday && <div className="wd-tom"><h2 className="small-title" style={{ fontSize: "var(--text-title)" }}>Tomorrow starts with</h2><p>{d.next.trim() ? `“${d.next.trim().replace(/\*/g, "")}”` : "Nothing yet. You can decide in the morning."}</p></div>}
          </section>
        )}
      </div>

      <aside className="wd-gauge" aria-label="This week">
        <Gauge week={week} mins={d.mins} last={isToday ? "Today" : "This day"} shown={state !== "start"} move={state === "writing" ? (mins, end) => (end ? set({ mins }) : (now.current = { ...now.current, mins }, setD(now.current))) : undefined} drop={drop} />
        {state === "writing" && (
          <div className="wd-clock">
            {isToday && <button className="btn line" onClick={() => set({ running: !d.running }, 0)}>{d.running ? "Pause the clock" : "Start the clock"}</button>}
            <p className="hint" style={{ margin: 0 }}>Drag the pin if the time is wrong.</p>
          </div>
        )}
      </aside>
    </div>
  );
}

function Field({ label, hint, value, onChange, ref }: { label: string; hint: string; value: string; onChange: (v: string) => void; ref?: React.Ref<HTMLTextAreaElement> }) {
  const fit = (el: HTMLTextAreaElement | null) => { if (el && !CSS.supports("field-sizing", "content")) { el.style.height = "0"; el.style.height = `${el.scrollHeight + 2}px`; } };
  return (
    <label className="wf">
      <span><span className="wf-l">{label}</span><span className="hint" style={{ display: "block", margin: 0 }}>{hint}</span></span>
      <textarea rows={1} maxLength={8000} value={value} onChange={(e) => { onChange(e.target.value); fit(e.target); }} ref={(el) => { fit(el); if (typeof ref === "function") ref(el); else if (ref) ref.current = el; }} />
    </label>
  );
}

/** The last six days and this one, as pins in a rail. This one can be dragged. */
function Gauge({ week, mins, last, shown, move, drop }: { week: Props["week"]; mins: number; last: string; shown: boolean; move?: (mins: number, end: boolean) => void; drop: boolean }) {
  const [small, setSmall] = useState(false);
  const [held, setHeld] = useState<number | null>(null); // the scale stands still while the pin is held
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const q = matchMedia("(max-width:820px)"), on = () => setSmall(q.matches);
    on(); q.addEventListener("change", on);
    return () => q.removeEventListener("change", on);
  }, []);
  const w = small ? 350 : 440, H = small ? 120 : 330, base = (small ? 44 : 44) + H, X = (i: number) => (small ? 46 : 66) + i * (small ? 47 : 57);
  const tallest = Math.max(mins, ...week.map((d) => d.mins));
  const top = held ?? Math.max(60, Math.ceil((tallest + 5) / 15) * 15), px = H / top, step = small || top > 90 ? 30 : 15;
  const a = base - 15, b = base + 21, x = X(6), h = Math.max(9, mins * px), y = base - h + 8, m = Math.round(mins);
  const line = "var(--color-blue)";
  const at = (e: React.PointerEvent) => {
    const r = svg.current!.getBoundingClientRect();
    return Math.max(0, Math.min(top, Math.round((base - ((e.clientY - r.top) * (b + 46)) / r.height) / px)));
  };
  return (
    <svg ref={svg} viewBox={`0 0 ${w} ${b + 46}`} width={w} height={b + 46}>
      {Array.from({ length: Math.floor(top / step) }, (_, i) => (i + 1) * step).map((t) => (
        <g key={t}><path d={`M28 ${base - t * px}H${w}`} stroke="var(--color-rule)" /><text x="0" y={base - t * px + 5} fontSize="15" fill="var(--color-graphite)">{t}</text></g>
      ))}
      <g stroke={line} strokeWidth="1.5" strokeLinejoin="round">
        <path d={`M34 ${a}H${w - 2}L${w - 24} ${b}H12z`} fill="var(--color-paper)" />
        <path d={`M12 ${b}H${w - 24}v14H12z`} fill="var(--color-blue-mid)" />
        <path d={`M${w - 24} ${b}L${w - 2} ${a}v14L${w - 24} ${b + 14}z`} fill="var(--color-blue-mid)" />
      </g>
      {week.map((d, i) => (
        <g key={i}>
          <ellipse cx={X(i)} cy={base} rx="10" ry="5" fill="var(--color-paper)" stroke={line} strokeWidth="1.5" />
          {d.mins > 0 && <path d={`M${X(i)} ${base}V${Math.min(base - 1, base - d.mins * px + 5)}`} stroke={line} strokeWidth="9" strokeLinecap="round" />}
          <text x={X(i)} y={b + 38} textAnchor="middle" fontSize="15" fill="var(--color-graphite)">{d.name}</text>
        </g>
      ))}
      <ellipse cx={x} cy={base} rx="13" ry="7" fill={shown ? "var(--color-paper)" : "var(--color-today)"} stroke={line} strokeWidth="1.5" />
      <text x={x} y={b + 38} textAnchor="middle" fontSize="15" fill={line}>{last}</text>
      {shown && (
        <g
          className={`wd-pin${drop ? " wd-drop" : ""}`} tabIndex={move ? 0 : -1} role="slider" aria-label="Minutes" aria-valuemin={0} aria-valuemax={MAX} aria-valuenow={m}
          onPointerDown={(e) => { if (!move) return; setHeld(top); e.currentTarget.setPointerCapture(e.pointerId); }}
          onPointerMove={(e) => { if (held !== null) move?.(at(e), false); }}
          onPointerUp={(e) => { if (held !== null) { setHeld(null); move?.(at(e), true); } }}
          onPointerCancel={() => { setHeld(null); move?.(mins, true); }}
          onKeyDown={(e) => {
            const by = ({ ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5 } as Record<string, number>)[e.key];
            if (by && move) { e.preventDefault(); move(cap(m + by), true); }
          }}
        >
          <rect x={x - 24} y={y - 46} width="48" height={h + 46} fill="transparent" />
          <path d={`M${x} ${base - 4}V${y}`} stroke={line} strokeWidth="17" strokeLinecap="round" />
          <path d={`M${x} ${base - 4}V${y}`} stroke="var(--color-today)" strokeWidth="14" strokeLinecap="round" />
          <text x={x} y={y - 31} textAnchor="middle" fontSize="22" fill={line}>{m}</text>
          <text x={x} y={y - 16} textAnchor="middle" fontSize="14" fill={line}>min</text>
        </g>
      )}
    </svg>
  );
}

/** Makes a phone photo small enough to keep: 1200 pixels wide at most, as a JPEG. Also leaves out where it was taken. */
async function shrink(file: File): Promise<string> {
  const img = await createImageBitmap(file);
  for (const [size, quality] of [[1200, 0.82], [1200, 0.65], [900, 0.6], [700, 0.5]]) {
    const k = Math.min(1, size / Math.max(img.width, img.height)), c = document.createElement("canvas");
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    const g = c.getContext("2d")!;
    g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    const s = c.toDataURL("image/jpeg", quality).split(",")[1];
    if (s.length < 500_000) return s;
  }
  throw new Error("Too big");
}
