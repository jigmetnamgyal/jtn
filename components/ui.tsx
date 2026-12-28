import Link from "next/link";
import type { ReactNode } from "react";
import { site, sample } from "@/lib/config";
import type { Entry } from "@/lib/entries";
import { titleOf } from "@/lib/entries";
import { plural } from "@/lib/days";
import { ideas } from "@/lib/ideas";
import type { Project } from "@/lib/work";
import { drawings } from "./drawings";

const LOOP = "M84 5C58 1 12 5 6 22c-5 17 30 23 60 22 30-1 52-10 49-24C112 7 70 2 34 9";

function NavLink({ href, label, here }: { href: string; label: string; here?: boolean }) {
  return (
    <Link className="nl" href={href} aria-current={here ? "page" : undefined}>
      {label}
      <svg viewBox="0 0 120 48" preserveAspectRatio="none" aria-hidden="true"><path vectorEffect="non-scaling-stroke" d={LOOP} /></svg>
    </Link>
  );
}

export type PageName = "home" | "days" | "work" | "writing" | "other";

export function Header({ page, right }: { page: PageName; right?: ReactNode }) {
  const links = (
    <>
      <NavLink href="/days" label="Days" here={page === "days"} />
      <NavLink href="/work" label="Work" here={page === "work"} />
      <NavLink href="/writing" label="Writing" here={page === "writing"} />
      {ideas.length > 0 && <NavLink href="/#ideas" label="Ideas" />}
      <NavLink href="/#about" label="About" />
    </>
  );
  return (
    <>
      {sample && <p className="sample label">Sample data. The days, articles and numbers here are made up.</p>}
      <header className="sn wrap" data-page={page}>
        <div className="sn-in">
          <Link className="sn-name" href="/">{site.name}</Link>
          {right ?? (
            <>
              <nav className="sn-links" aria-label="Main">{links}</nav>
              <details className="sn-menu"><summary>Menu</summary><nav aria-label="Main">{links}</nav></details>
            </>
          )}
        </div>
        <div className="checks" />
      </header>
    </>
  );
}

export function Footer() {
  return (
    <footer className="wrap">
      <div className="checks" />
      <div className="sf-in">
        <p className="label">{site.name}, 2027</p>
        <div className="sf-links">
          <NavLink href="/visitors" label="Visitors" />
          {site.email && <a className="nl" href={`mailto:${site.email}`}>Email</a>}
          {site.github && <a className="nl" href={site.github}>GitHub</a>}
          <a className="nl" href="/rss.xml">RSS</a>
        </div>
      </div>
    </footer>
  );
}

export function SectionHead({ title, note, href }: { title: string; note?: string; href?: string }) {
  return (
    <div className="sh">
      <h2>{href ? <Link href={href}>{title}</Link> : title}</h2>
      <i />
      {note && <span>[ {note} ]</span>}
    </div>
  );
}

export function Figure({ no, caption, year, children }: { no: number; caption: string; year: number | string; children: ReactNode }) {
  return (
    <figure className="fg">
      <span className="fg-t fg-no">Fig_{String(no).padStart(3, "0")}</span>
      <figcaption className="fg-t fg-cap">[ {caption} ]</figcaption>
      <span className="fg-t fg-yr">{year}</span>
      <div className="fg-art">{children}</div>
    </figure>
  );
}

export function Row({ text, end, href }: { text: string; end: string; href?: string }) {
  const inside = <><span>{text}</span><i /><b>{end}</b></>;
  return href ? <Link className="ls" href={href}>{inside}</Link> : <div className="ls">{inside}</div>;
}

export function Exploded({ project: p }: { project: Project }) {
  const { base, how, a, b, glass } = p.labels;
  const Left = ({ t }: { t: string }) => <span className="ex-c ex-cl"><b>{t}</b><i /></span>;
  const Right = ({ t }: { t: string }) => <span className="ex-c ex-cr"><i /><b>{t}</b></span>;
  const layer = (i: number) => ({ "--i": i }) as React.CSSProperties;
  return (
    <div className="ex" data-shape={p.shape} tabIndex={0} role="group" aria-label={`${p.name}, taken apart`}>
      <span className="ex-g ex-gl" /><span className="ex-g ex-gr" />
      <div className="ex-l ex-case" style={layer(0)}><span className="ex-s" /><div className="ex-p" /><Right t={base} /></div>
      <div className="ex-l" style={layer(1)}><span className="ex-s" /><div className="ex-p">{drawings[p.id]}</div><Left t={how} /></div>
      <div className="ex-l ex-shot" style={layer(2)}><span className="ex-s" /><div className="ex-p"><img src={p.shots[1]} alt="" loading="lazy" /></div><Right t={b} /></div>
      <div className="ex-l ex-shot" style={layer(3)}><span className="ex-s" /><div className="ex-p"><img src={p.shots[0]} alt={`${p.name}, ${a.toLowerCase()}`} loading="lazy" /></div><Left t={a} /></div>
      <div className="ex-l ex-glass" style={layer(4)}><div className="ex-p" /><Right t={glass} /></div>
    </div>
  );
}

/** The words beside a project. What it taught comes from your days, so it fills in as you write. */
export function ProjectNote({ project: p, entries, today, big }: { project: Project; entries: Entry[]; today: number; big?: boolean }) {
  const days = entries.filter((e) => e.project === p.id).sort((a, b) => b.day - a.day);
  const seen = new Set<string>();
  const lessons = days.filter((e) => !seen.has(titleOf(e)) && seen.add(titleOf(e))).slice(0, big ? 3 : 2);
  const going = days.length > 0 && today - days[0].day < 14;
  return (
    <div className={big ? "pn big" : "pn"}>
      <h3>{p.name}</h3>
      <p>{p.text}</p>
      <div className="pn-b">
        {lessons.length > 0 && (
          <>
            <h4>What it taught me</h4>
            {lessons.map((e) => <Row key={e.day} text={titleOf(e)} end={`Day ${e.day}`} href={`/days/${e.day}`} />)}
          </>
        )}
        <p className="pn-m label quiet">{p.kind}{days.length > 0 && `, ${plural(days.length, "day")}${going ? " so far" : ""}`}</p>
      </div>
    </div>
  );
}

export function WritingRow({ href, title, meta }: { href: string; title: string; meta: string }) {
  return <Link className="wt" href={href}><strong>{title}</strong><span className="label quiet">{meta}</span></Link>;
}

export function Photo({ src, caption, side = "left", empty }: { src?: string; caption: string; side?: "left" | "right"; empty?: string }) {
  return (
    <figure className={`pp ${side}`}>
      <div className="pp-paper">
        {src ? <img src={src} alt={caption} loading="lazy" /> : <div className="pp-none label blue">{empty}</div>}
        <svg className="pp-pin" viewBox="0 0 44 56" aria-hidden="true"><path d="M17 50h10" strokeWidth="1" /><path d="M22 48V22" strokeWidth="4" /><circle cx="22" cy="14" r="10" /><path d="M17 12c1-3 3-4 6-4" /></svg>
      </div>
      <figcaption className="label quiet">{caption}</figcaption>
    </figure>
  );
}

export function PenLine() {
  return (
    <svg className="pm" viewBox="0 0 240 24" preserveAspectRatio="none" aria-hidden="true" style={{ left: -4, bottom: -9, width: "calc(100% + 8px)", height: 11 }}>
      <path vectorEffect="non-scaling-stroke" d="M4 9C70 4 160 3 236 6 180 7 104 11 58 19c38-4 82-5 118-4" />
    </svg>
  );
}

/** Turns *stars* into pen marks: a line under words in a title, a loop around words elsewhere. */
export function Penned({ text, mark }: { text: string; mark: "line" | "loop" }) {
  return text.split(/\*([^*\n]+)\*/).map((s, i) => i % 2 ? (
    <span className={mark === "line" ? "pen" : "pen looped"} key={i}>
      {s}
      {mark === "line" ? <PenLine /> : (
        <svg className="pm" viewBox="0 0 240 80" preserveAspectRatio="none" aria-hidden="true">
          <path vectorEffect="non-scaling-stroke" d="M176 7C122-1 24 6 9 36-3 64 62 76 128 74c62-2 108-17 104-42C227 9 146 3 66 13" />
        </svg>
      )}
    </span>
  ) : s);
}
