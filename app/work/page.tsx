import type { Metadata } from "next";
import { connection } from "next/server";
import { Exploded, Figure, Footer, Header, ProjectNote } from "@/components/ui";
import { drumOf, drumYear } from "@/lib/days";
import { getEntries, today as getToday } from "@/lib/entries";
import { projects } from "@/lib/work";

export const metadata: Metadata = { title: "Work", description: "Things I made with what I learned, taken apart layer by layer." };
const count = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];

export default async function Work() {
  await connection();
  const [entries, today] = await Promise.all([getEntries(), getToday()]);
  const list = [...entries.values()], year = drumYear(drumOf(Math.max(1, today)));
  return (
    <>
      <Header page="work" />
      <main className="wrap end">
        <div className="cols page-top">
          <h1 className="title two">Things I made with what I learned</h1>
          <p className="lead">{count[projects.length] ?? projects.length} {projects.length === 1 ? "project" : "projects"}, taken apart. Point at a drawing to pull it further open and see its real colours.</p>
        </div>
        {projects.map((p, i) => (
          <section className={`cols work-row${i % 2 ? " flip" : ""}`} key={p.id} id={p.id} aria-label={p.name}>
            <div className="two"><Figure no={i + 1} caption={p.name} year={year}><Exploded project={p} /></Figure></div>
            <ProjectNote big project={p} entries={list} today={today} />
          </section>
        ))}
      </main>
      <Footer />
    </>
  );
}
