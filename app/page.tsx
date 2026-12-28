import Link from "next/link";
import { connection } from "next/server";
import { Hero } from "@/components/Hero";
import { NearWords } from "@/components/NearWords";
import { Exploded, Figure, Footer, Header, Photo, ProjectNote, Row, SectionHead, WritingRow } from "@/components/ui";
import { WorldMap } from "@/components/Visitors";
import { getArticles, type Article } from "@/lib/articles";
import { sample, site } from "@/lib/config";
import { DRUM, dateOf, dayMonth, drumOf, drumYear, longDate, plural, weekday } from "@/lib/days";
import { drumMinutes, getEntries, gist, tally, today as getToday } from "@/lib/entries";
import { ideas } from "@/lib/ideas";
import { countryName, getStats } from "@/lib/stats";
import { meta } from "@/lib/view";
import { projects } from "@/lib/work";

export default async function Home() {
  await connection();
  const [entries, today] = await Promise.all([getEntries(), getToday()]);
  const articles = getArticles();
  const stats = await getStats(articles.map((a) => a.slug));

  const list = [...entries.values()].filter((e) => e.day <= today);
  const last = list.at(-1)?.day ?? 0;
  const drum = drumOf(last || Math.max(1, today)), offset = drum * DRUM, year = drumYear(drum);
  const mins = drumMinutes(entries, drum, today);
  const words = Object.fromEntries(list.filter((e) => drumOf(e.day) === drum).map((e) => [e.day, { learned: gist(e.learned), made: gist(e.made), next: gist(e.next) }]));
  const t = tally(entries, today);
  const first = dateOf(1), before = today < 1;

  const latest = (id: string) => list.findLast((e) => e.project === id)?.day ?? 0;
  const work = [...projects].sort((a, b) => latest(b.id) - latest(a.id));
  const [lead, ...others] = articles.filter((a) => a.kind === "article");
  const reflections = articles.filter((a) => a.kind === "reflection");
  const waiting = ideas.filter((i) => !i.dropped).length;
  let fig = 1;

  const count = t.days === 0 ? "No notes yet." : t.days === 1 && !t.missed ? "One note so far."
    : `${plural(t.days, "day")} and ${plural(t.hours, "hour")} so far. ${t.missed ? `I missed ${t.missed}, and ${t.missed === 1 ? "it plays as a rest" : "they play as rests"}.` : "None missed."}`;

  return (
    <>
      <Header page="home" />
      <main>
        <h1 hidden>{site.name}</h1>
        <Hero
          key={`${drum}-${last}`} mins={mins} words={words} offset={offset} year={year} today={today} last={last} summary={count}
          figure={{ no: "Fig_001", caption: "Music box" }}
          empty={{
            title: before ? "Day 1 is coming" : `Day ${today}`,
            date: before ? longDate(first) : `Today, ${weekday(dateOf(today))} ${dayMonth(dateOf(today))}`,
            learned: before ? "The drum is empty. It has 364 holes, one for each day of 52 weeks." : "Nothing on the drum yet.",
            made: before ? "This site, so there is somewhere to put the pins." : "",
            next: before ? `The first pin goes in on ${weekday(first)} ${dayMonth(first)}.` : "The first pin goes in tonight.",
          }}
          intro={
            <p className="lead drop">
              I learn something every day, then make something with it. The machine here is a music box that keeps count. Every day is a pin on its drum, and
              {t.days > 1 ? " turning the crank plays the year back." : t.days === 1 ? " the first one is in." : ` the first one goes in ${before ? `on ${dayMonth(first)}` : "today"}.`}
            </p>
          }
        />

        {work.length > 0 && (
          <section className="wrap band" id="work" aria-label="Work">
            <SectionHead title="Work" href="/work" note={`${plural(work.length, "project")}${t.days ? `, ${plural(t.days, "day")}` : ""}`} />
            <div className="cols">
              {work.map((p, i) => i === 0 ? (
                <div className="cols lead-work" key={p.id}>
                  <div className="two"><Figure no={++fig} caption={p.name} year={year}><Exploded project={p} /></Figure></div>
                  <ProjectNote big project={p} entries={list} today={today} />
                </div>
              ) : (
                <div className="stack" key={p.id}>
                  <Figure no={++fig} caption={p.name} year={year}><Exploded project={p} /></Figure>
                  <ProjectNote project={p} entries={list} today={today} />
                </div>
              ))}
            </div>
          </section>
        )}

        {articles.length > 0 && (
          <section className="wrap band" id="writing" aria-label="Writing">
            <SectionHead title="Writing" href="/writing" note={[others.length + (lead ? 1 : 0) > 0 && plural(others.length + 1, "article"), reflections.length > 0 && plural(reflections.length, "reflection")].filter(Boolean).join(", ")} />
            <div className="cols">
              {lead && (
                <article className="two">
                  {lead.figure === "words" && <div style={{ marginBottom: 36 }}><NearWords frame={{ no: `Fig_00${++fig}`, year }} /></div>}
                  <h3 className="lead-title"><Link href={`/writing/${lead.slug}`}>{lead.title}</Link></h3>
                  {lead.summary && <p className="lead" style={{ marginTop: 12 }}>{lead.summary}</p>}
                  <p className="label quiet" style={{ marginTop: 12 }}>{meta(lead, stats)}</p>
                </article>
              )}
              <div>
                <List title="Articles" items={others.slice(0, 4)} />
                <List title="Reflections" items={reflections.slice(0, 3)} />
              </div>
            </div>
          </section>
        )}

        {ideas.length > 0 && (
          <section className="wrap band" id="ideas" aria-label="Ideas">
            <SectionHead title="Ideas" note={[waiting > 0 && `${waiting} waiting`, ideas.length > waiting && `${ideas.length - waiting} dropped`].filter(Boolean).join(", ")} />
            <table className="tb ideas narrow">
              <thead className="label"><tr><th>Idea</th><th>What happened</th></tr></thead>
              <tbody>{ideas.map((i) => <tr key={i.idea}><td>{i.dropped ? <s>{i.idea}</s> : i.idea}</td><td>{i.why}</td></tr>)}</tbody>
            </table>
          </section>
        )}

        {stats && stats.visitors > 0 && (
          <section className="wrap band" id="visitors" aria-label="Visitors">
            <SectionHead title="Visitors" href="/visitors" note={`${plural(stats.countries.length, "country", "countries")}`} />
            <div className="cols">
              <div className="two">
                <Figure no={++fig} caption="Where from" year={year}>
                  <WorldMap countries={stats.countries.map((c) => ({ ...c, name: countryName(c.code) }))} />
                </Figure>
              </div>
              <div className="visit">
                <p className="big-n">{stats.visitors.toLocaleString("en-GB")}</p>
                <p className="lead">{stats.visitors === 1 ? "person has" : "people have"} stopped by so far.{stats.countries.length > 5 && " Most of them are from here."}</p>
                <div className="visit-list">
                  {stats.countries.slice(0, 5).map((c) => <Row key={c.code} text={countryName(c.code)} end={c.n.toLocaleString("en-GB")} />)}
                  <p style={{ marginTop: 18 }}><Link className="btn line" href="/visitors">See all the numbers</Link></p>
                </div>
              </div>
            </div>
          </section>
        )}

        <section className="wrap band cols about end" id="about" aria-label="About">
          {(site.photo || sample) && <Photo src={site.photo || undefined} empty="Your photo goes here" caption="Me, most mornings" />}
          <div className="two">
            <p className="about-say">
              I’m Jigme. I design and build apps, websites and products, and I write down what each one teaches me.{" "}
              {before ? `Day 1 is ${weekday(first)} ${dayMonth(first)}.` : last === today ? `Day ${today + 1} is tomorrow.` : `Day ${today} is tonight.`}
            </p>
            {site.email && <p style={{ marginTop: 32 }}><a className="btn" href={`mailto:${site.email}`}>Write to me</a></p>}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );

  function List({ title, items }: { title: string; items: Article[] }) {
    return items.length > 0 && (
      <div className="wt-list">
        <h3 className="small-title">{title}</h3>
        {items.map((a) => <WritingRow key={a.slug} href={`/writing/${a.slug}`} title={a.title} meta={meta(a, stats)} />)}
      </div>
    );
  }
}
