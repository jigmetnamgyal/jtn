import type { Metadata } from "next";
import { connection } from "next/server";
import { Footer, Header, Row } from "@/components/ui";
import { Score } from "@/components/Score";
import { dateOf, dayMonth, plural, weekday } from "@/lib/days";
import { getEntries, tally, titleOf, today as getToday, type Entry } from "@/lib/entries";

export const metadata: Metadata = { title: "Days", description: "Every day I learned something, and what it was." };

export default async function Days() {
  await connection();
  const [entries, today] = await Promise.all([getEntries(), getToday()]);
  const list = [...entries.values()].reverse(), t = tally(entries, today), last = list[0]?.day ?? 0;
  const months = new Map<string, Entry[]>();
  for (const e of list) {
    const d = dateOf(e.day), k = `${new Intl.DateTimeFormat("en-GB", { month: "long", timeZone: "UTC" }).format(d)} ${d.getUTCFullYear()}`;
    months.set(k, [...(months.get(k) ?? []), e]);
  }
  const from = 1, to = Math.max(today, 1) + 14;
  return (
    <>
      <Header page="days" />
      <main className="end">
        <div className="wrap cols page-top">
          <h1 className="title two">{list.length ? "Every day so far" : "No days yet"}</h1>
          <p className="lead">
            {list.length
              ? `${plural(t.days, "day")}, ${plural(t.hours, "hour")}. ${t.missed ? `${t.missed} missed.` : "None missed."} Press a note to hear it and open its day.`
              : `The first one is ${weekday(dateOf(1))} ${dayMonth(dateOf(1))} ${dateOf(1).getUTCFullYear()}.`}
          </p>
        </div>
        {last > 0 && <Score key={last} from={from} to={to} shown={last} today={today} go mins={Array.from({ length: to - from + 1 }, (_, i) => entries.get(from + i)?.mins ?? (from + i >= today ? -1 : 0))} />}
        {[...months].map(([name, days]) => (
          <section className="wrap band cols" key={name} aria-label={name}>
            <div><h2 className="head">{name}</h2><p className="label quiet">{plural(days.length, "day")}</p></div>
            <div className="two">{days.map((e) => <Row key={e.day} text={titleOf(e)} end={`Day ${e.day}`} href={`/days/${e.day}`} />)}</div>
          </section>
        ))}
      </main>
      <Footer />
    </>
  );
}
