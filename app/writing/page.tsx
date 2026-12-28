import type { Metadata } from "next";
import { connection } from "next/server";
import { Footer, Header, WritingRow } from "@/components/ui";
import { getArticles } from "@/lib/articles";
import { getStats } from "@/lib/stats";
import { meta } from "@/lib/view";

export const metadata: Metadata = { title: "Writing", description: "Longer pieces that grew out of single days." };

export default async function Writing() {
  await connection();
  const all = getArticles(), stats = await getStats(all.map((a) => a.slug));
  const groups = [["Articles", all.filter((a) => a.kind === "article")], ["Reflections", all.filter((a) => a.kind === "reflection")]] as const;
  return (
    <>
      <Header page="writing" />
      <main className="wrap end">
        <div className="cols page-top">
          <h1 className="title two">{all.length ? "Some days turn into more" : "Nothing long yet"}</h1>
          <p className="lead">{all.length ? "Articles explain one thing I learned. Reflections are about how the learning is going." : "When a day needs more room than its pin, the article goes here."}</p>
        </div>
        {groups.map(([name, list]) => list.length > 0 && (
          <section className="cols writing-group" key={name} aria-label={name}>
            <h2 className="head">{name}</h2>
            <div className="two">{list.map((a) => <WritingRow key={a.slug} href={`/writing/${a.slug}`} title={a.title} meta={meta(a, stats)} />)}</div>
          </section>
        ))}
      </main>
      <Footer />
    </>
  );
}
