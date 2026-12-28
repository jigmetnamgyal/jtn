import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Figure, Footer, Header, Row } from "@/components/ui";
import { DayBars, MapKey, WorldMap } from "@/components/Visitors";
import { getArticles } from "@/lib/articles";
import { plural } from "@/lib/days";
import { countryName, getStats } from "@/lib/stats";

export const metadata: Metadata = { title: "Visitors", description: "How many people came, where from, and what they read." };

export default async function Visitors() {
  await connection();
  const articles = getArticles(), stats = await getStats(articles.map((a) => a.slug));
  const some = stats && stats.visitors > 0, year = stats?.days.at(-1)?.date.slice(0, 4) ?? "";
  const countries = stats?.countries.map((c) => ({ ...c, name: countryName(c.code) })) ?? [];
  const read = articles.map((a) => ({ a, s: stats?.articles[a.slug] })).filter((x) => x.s && x.s.viewers > 0).sort((x, y) => y.s!.viewers - x.s!.viewers);
  return (
    <>
      <Header page="other" />
      <main className="wrap end">
        <div className="cols page-top">
          <h1 className="title two">{some ? `${plural(stats.visitors, "person", "people")} from ${plural(countries.length, "country", "countries")}` : "Nobody has come by yet"}</h1>
          <p className="lead">{some ? "Counted without cookies. The site keeps totals only, never who you are. New numbers every 15 minutes." : stats ? "The count starts with the first visitor." : "The counter is not connected."}</p>
        </div>
        {some && (
          <>
            <section aria-label="Countries">
              <Figure no={1} caption="Where from" year={year}><WorldMap countries={countries} /></Figure>
              <MapKey max={countries[0]?.n ?? 0} />
              <div className="lands">{countries.map((c) => <Row key={c.code} text={c.name} end={c.n.toLocaleString("en-GB")} />)}</div>
            </section>
            <section className="band cols" aria-label="The last 30 days">
              <div className="two"><Figure no={2} caption="People per day" year={year}><DayBars days={stats.days} /></Figure></div>
              <div><h2 className="head">Last 30 days</h2><p className="lead" style={{ marginTop: 14 }}>Each bar is one day. Point at a bar to read it. Someone who comes back on another day is counted on both days, but only once in the total.</p></div>
            </section>
            {read.length > 0 && (
              <section className="band cols" aria-label="Articles">
                <div><h2 className="head">What they read</h2><p className="lead" style={{ marginTop: 14 }}>A viewer opened the piece. A read got to the end and took enough time to have read it.</p></div>
                <table className="tb two">
                  <thead className="label"><tr><th>Piece</th><th className="num">Viewers</th><th className="num">Reads</th></tr></thead>
                  <tbody>{read.map(({ a, s }) => <tr key={a.slug}><td><Link href={`/writing/${a.slug}`}>{a.title}</Link></td><td className="num">{s!.viewers.toLocaleString("en-GB")}</td><td className="num">{s!.reads.toLocaleString("en-GB")}</td></tr>)}</tbody>
                </table>
              </section>
            )}
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
