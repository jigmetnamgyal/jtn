import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Header } from "@/components/ui";
import { dateOf, longDate, WEEK, row } from "@/lib/days";
import { getDraft, getEntries, plain, writingDay } from "@/lib/entries";
import { kv } from "@/lib/kv";
import { hasPassword, mayWrite } from "@/lib/session";
import { sample } from "@/lib/config";
import { projects } from "@/lib/work";
import { Desk } from "./Desk";
import { Login } from "./Login";

export const metadata: Metadata = { title: "Write", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const Only = () => (
  <p className="wd-priv label"><svg viewBox="0 0 18 22" aria-hidden="true"><path d="M4.500 9V6a4.500 4.500 0 0 1 9 0v3M2 9h14v11H2zM9 13.500v3" /></svg><span>{sample ? "Anyone can try this page" : "Only you can see this page"}</span></p>
);
const Shell = ({ children }: { children: React.ReactNode }) => <><Header page="other" right={<Only />} /><main className="wrap">{children}</main><Footer /></>;

export default async function Write({ searchParams }: { searchParams: Promise<{ day?: string }> }) {
  if (!sample && (!kv() || !hasPassword())) return (
    <Shell>
      <div className="login">
        <h1 className="head">Two things to set up</h1>
        <p className="lead" style={{ margin: "16px 0" }}>This page saves your days, so it needs somewhere to put them and a password. Both are in your project on Vercel.</p>
        <ol className="lead" style={{ paddingLeft: 24 }}>
          {!kv() && <li>Storage: add Upstash Redis from the Storage tab.</li>}
          {!hasPassword() && <li>Password: add WRITE_PASSWORD under Settings, Environment Variables.</li>}
        </ol>
        <p className="lead" style={{ marginTop: 16 }}>Then redeploy and come back.</p>
      </div>
    </Shell>
  );
  if (!(await mayWrite())) return <Shell><Login /></Shell>;

  const now = writingDay(), entries = await getEntries(), { day: wanted } = await searchParams;
  if (now < 1) return (
    <Shell><div className="login"><h1 className="head">Not yet</h1><p className="lead" style={{ margin: "16px 0 28px" }}>The first pin goes in on {longDate(dateOf(1))}. This page opens at 4 that morning.</p><Link className="btn line" href="/">Back to the machine</Link></div></Shell>
  );
  const asked = Number(wanted), day = Number.isInteger(asked) && asked >= 1 && asked < now && (entries.has(asked) || asked === now - 1) ? asked : now;
  const entry = entries.get(day), draft = await getDraft(day);
  const before = [...entries.values()].findLast((e) => e.day < day);
  const late = day === now && now > 1 && !entries.has(now - 1) && (await getDraft(now - 1));

  return (
    <Shell>
      <Desk
        key={day} day={day} isToday={day === now} date={longDate(dateOf(day))} published={Boolean(entry)}
        saved={draft ?? (entry ? { learned: entry.learned, made: entry.made, next: entry.next, project: entry.project, mins: entry.mins, photo: entry.photo, running: false, at: 0 } : null)}
        week={Array.from({ length: 6 }, (_, i) => ({ name: WEEK[row(day - 6 + i)], mins: entries.get(day - 6 + i)?.mins ?? 0 }))}
        ask={before?.next ? { text: plain(before.next), when: before.day === day - 1 ? "last night" : `on day ${before.day}` } : null}
        projects={projects.map((p) => ({ id: p.id, name: p.name }))} serverNow={Date.now()}
        unfinished={late && late.learned.trim() ? now - 1 : null}
      />
    </Shell>
  );
}
