import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Fragment } from "react";
import { NearWords } from "@/components/NearWords";
import { ReadMark } from "@/components/Track";
import { Footer, Header, Row } from "@/components/ui";
import { getArticles, render } from "@/lib/articles";
import { plural } from "@/lib/days";
import { getEntries, titleOf } from "@/lib/entries";
import { getStats } from "@/lib/stats";
import { articleDate } from "@/lib/view";

type Props = { params: Promise<{ slug: string }> };
const find = async (p: Props["params"]) => { const { slug } = await p; return getArticles().find((a) => a.slug === slug); };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await find(params);
  return a ? { title: a.title, description: a.summary, openGraph: { type: "article", publishedTime: a.date } } : {};
}

export default async function ArticlePage({ params }: Props) {
  await connection();
  const a = await find(params);
  if (!a) notFound();
  const all = getArticles(), stats = await getStats(all.map((x) => x.slug)), s = stats?.articles[a.slug];
  const from = a.day ? (await getEntries()).get(a.day) : undefined;
  const parts = render(a), year = a.date.slice(0, 4);
  return (
    <>
      <Header page="writing" />
      <main className="wrap art end">
        <aside className="art-side">
          <div>
            <Row text="Written" end={`${articleDate(a)} ${year}`} />
            <Row text="Takes" end={plural(a.minutes, "minute")} />
            {s && s.viewers > 0 && <><Row text="Viewers" end={s.viewers.toLocaleString("en-GB")} /><Row text="Read to the end" end={s.reads.toLocaleString("en-GB")} /></>}
          </div>
          {from && <div><h2 className="small-title">It started as</h2><Row text={titleOf(from)} end={`Day ${from.day}`} href={`/days/${from.day}`} /></div>}
          <Link className="btn line" style={{ alignSelf: "start" }} href="/writing">All writing</Link>
        </aside>
        <article>
          <h1 className="art-title">{a.title}</h1>
          {parts.map((html, i) => (
            <Fragment key={i}>
              {i > 0 && <div style={{ marginTop: 40 }}><NearWords frame={{ no: `Fig_00${i}`, year }} /></div>}
              <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
            </Fragment>
          ))}
          <ReadMark path={`/writing/${a.slug}`} minutes={a.minutes} />
        </article>
      </main>
      <Footer />
    </>
  );
}
