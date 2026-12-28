import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { NearWords } from "@/components/NearWords";
import { PlayWeek, Score } from "@/components/Score";
import { Exploded, Figure, Footer, Header, Penned, Photo, WritingRow } from "@/components/ui";
import { getArticles } from "@/lib/articles";
import { sample } from "@/lib/config";
import { dateOf, drumOf, drumYear, longDate, noteName } from "@/lib/days";
import { getEntries, gist, plain, restOf, titleOf, today as getToday } from "@/lib/entries";
import { getStats } from "@/lib/stats";
import { meta } from "@/lib/view";
import { projects } from "@/lib/work";

type Props = { params: Promise<{ day: string }> };
const find = async (p: Props["params"]) => {
  const { day } = await p;
  return /^[1-9]\d{0,5}$/.test(day) ? (await getEntries()).get(Number(day)) : undefined;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection();
  const e = await find(params);
  return e ? { title: `Day ${e.day}: ${titleOf(e)}`, description: gist(e.made || e.learned, 155) } : {};
}

export default async function Day({ params }: Props) {
  await connection();
  const e = await find(params);
  if (!e) notFound();
  const [entries, today] = await Promise.all([getEntries(), getToday()]);
  const { day } = e, year = drumYear(drumOf(day)), body = restOf(e), project = projects.find((p) => p.id === e.project);
  const grew = getArticles().filter((a) => a.day === day), stats = grew.length ? await getStats(getArticles().map((a) => a.slug)) : null;
  const worked = [...entries.values()].filter((x) => x.project === e.project && x.day <= day).length;
  const from = Math.max(1, day - 60), to = day + 60;
  const photo = e.photo ? `/api/photo/${day}?v=${e.photo}` : undefined;
  let fig = 0;

  return (
    <>
      <Header page="days" />
      <main>
        <Score key={day} from={from} to={to} shown={day} today={today} go mins={Array.from({ length: to - from + 1 }, (_, i) => entries.get(from + i)?.mins ?? (from + i >= today ? -1 : 0))} />
        <div className="wrap cols day-top">
          <div className="two">
            <p className="day-no label">Day {day}{day === today && <span className="box" role="img" aria-label="Today" />}</p>
            <h1 className="title day-title"><Penned text={e.learned.split("\n")[0].trim()} mark="line" /></h1>
            <p className="lead" style={{ margin: "28px 0" }}>{longDate(dateOf(day))}. {e.mins} minutes. It plays {noteName(day)}.</p>
            <PlayWeek />
          </div>
          {(photo || (sample && day === today)) && <Photo side="right" src={photo} empty="The day’s photo goes here" caption={day === today ? "A photo from today" : "A photo from that day"} />}
        </div>

        {(body.length > 0 || e.figure) && (
          <section className="wrap band cols" aria-label="Learned">
            <div className={e.figure ? "" : "two"}>
              <h2 className="head">Learned</h2>
              <div className="day-text">{body.map((p, i) => <p className={`lead${i || p.length < 150 ? "" : " drop"}`} key={i}>{p}</p>)}</div>
            </div>
            {e.figure === "words" && <div className="two"><NearWords frame={{ no: `Fig_00${++fig}`, year }} /></div>}
          </section>
        )}

        {(e.made || project) && (
          <section className="wrap band cols" aria-label="Made">
            {project && <div className="two last"><Figure no={++fig} caption={project.name} year={year}><Exploded project={project} /></Figure></div>}
            <div className={project ? "day-made" : "two"}>
              <h2 className="head">Made</h2>
              <div className="day-text">{(e.made ? plain(e.made) : "Nothing to show yet.").split("\n").filter(Boolean).map((p, i) => <p className="lead" key={i}>{p}</p>)}</div>
              {project && <p className="label quiet day-count">{project.name}. {day === today ? `Today is day ${worked} of working on it.` : `This was day ${worked} of working on it.`}</p>}
            </div>
          </section>
        )}

        {(e.next || grew.length > 0) && (
          <section className="wrap band cols" aria-label="Next">
            {e.next && <div className={grew.length ? "" : "two"}><h2 className="head">Next</h2><p className="lead next-words" style={{ textAlign: "left" }}><Penned text={e.next} mark="loop" /></p></div>}
            {grew.length > 0 && <div className="two"><h2 className="small-title">This day grew into</h2>{grew.map((a) => <WritingRow key={a.slug} href={`/writing/${a.slug}`} title={a.title} meta={meta(a, stats, false)} />)}</div>}
          </section>
        )}

        <nav className="wrap" aria-label="Other days">
          <div className="turn"><Turn to={day - 1} name={day === today ? "Yesterday" : "The day before"} /><Turn to={day + 1} name={day === today ? "Tomorrow" : "The day after"} /></div>
        </nav>
      </main>
      <Footer />
    </>
  );

  function Turn({ to, name }: { to: number; name: string }) {
    const x = entries.get(to);
    if (to < 1) return <div><span className="label quiet">Before this</span><span className="head">Nothing</span><p>This is where it starts.</p></div>;
    if (x) return <Link href={`/days/${to}`}><span className="label quiet">{name}, {x.mins} minutes</span><span className="head">Day {to}</span><p>{titleOf(x)}</p></Link>;
    return (
      <div>
        <span className="label quiet">{name}</span><span className="head">Day {to}<span className="ring" /></span>
        <p>{to > today ? "An empty hole, for now." : to === today ? "Not written yet. It is still today." : "I missed this day."}</p>
      </div>
    );
  }
}
