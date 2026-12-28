import assert from "node:assert/strict";
import { test } from "node:test";
import { parse, render } from "../lib/articles.ts";
import { readStats, recordHit } from "../lib/count.ts";
import { dateOf, dayAt, drumOf, drumYear, iso, row } from "../lib/days.ts";
import { gist, plain, tally, titleOf, type Entry } from "../lib/entries.ts";
import { memory } from "../lib/kv.ts";
import { drawMachine } from "../lib/machine.ts";

const at = (local: string) => dayAt(new Date(local + "+06:00")); // Thimphu
const entry = (day: number, more: Partial<Entry> = {}): Entry => ({ day, learned: "One thing", made: "", next: "", project: null, mins: 30, ...more });

test("a day starts at 4 in the morning in Thimphu", () => {
  assert.equal(at("2026-12-31T22:00"), 0);
  assert.equal(at("2027-01-01T03:59"), 0);
  assert.equal(at("2027-01-01T04:00"), 1);
  assert.equal(at("2027-01-02T02:30"), 1); // writing late still counts for the evening
  assert.equal(at("2027-05-08T21:00"), 128);
});

test("weekdays and drums", () => {
  assert.equal(row(1), 4); // Friday
  assert.equal(row(128), dateOf(128).getUTCDay() - 1);
  assert.equal(iso(128), "2027-05-08");
  assert.deepEqual([1, 364, 365, 728, 729].map(drumOf), [0, 0, 1, 1, 2]);
  assert.deepEqual([0, 1, 2, 3].map(drumYear), [2027, 2028, 2029, 2030]);
});

test("today is not missed until it is over", () => {
  const e = new Map([1, 2, 4].map((d) => [d, entry(d)]));
  assert.deepEqual(tally(e, 5), { days: 3, hours: 2, missed: 1 });
  assert.equal(tally(e, 6).missed, 2);
  assert.equal(tally(new Map(), 0).missed, 0);
});

test("titles, pen marks and short versions", () => {
  assert.equal(titleOf(entry(1, { learned: "Rank *by meaning*, always\nMore" })), "Rank by meaning, always");
  assert.equal(gist("First line\nSecond line."), "First line. Second line.");
  assert.ok(gist("A long sentence that goes on. ".repeat(20)).length <= 190);
  assert.ok(gist("word ".repeat(200)).length <= 200);
});

test("people are counted once, robots of the same address are capped", async () => {
  const db = memory(), now = new Date("2027-02-01T10:00:00Z");
  const hit = (ip: string, country: string | null, more = {}) => recordHit(db, { ip, agent: "Firefox", country, ...more }, now);
  await hit("1.1.1.1", "BT"); await hit("1.1.1.1", "BT"); await hit("2.2.2.2", "IN", { slug: "a" }); await hit("3.3.3.3", null, { slug: "a" });
  await hit("2.2.2.2", "IN", { slug: "a", read: true }); await hit("2.2.2.2", "IN", { slug: "a", read: true });
  const s = await readStats(db, ["a", "b"], now);
  assert.equal(s.visitors, 3);
  assert.deepEqual(s.countries, [{ code: "BT", n: 1 }, { code: "IN", n: 1 }]);
  assert.deepEqual(s.articles, { a: { viewers: 2, reads: 1 }, b: { viewers: 0, reads: 0 } });
  assert.equal(s.days.length, 30);
  assert.deepEqual(s.days.at(-1), { date: "2027-02-01", n: 3 });
  let last = true;
  for (let i = 0; i < 130; i++) last = await recordHit(db, { ip: "9.9.9.9", agent: `Fake ${i}`, country: "US" }, now);
  assert.equal(last, false);
  assert.equal((await readStats(db, [], now)).countries.find((c) => c.code === "US")!.n, 120);
});

test("articles say what is wrong with them", () => {
  const ok = parse("x", '---\ntitle: "A: b"\ndate: 2027-01-31\nkind: reflection\n---\nHello\n\n{{words}}\n\nBye');
  assert.equal(ok.title, "A: b");
  assert.equal(ok.kind, "reflection");
  assert.equal(render(ok).length, 2);
  assert.throws(() => parse("x", "no top"), /x\.md needs/);
  assert.throws(() => parse("x", "---\ntitle: a\ndate: 31 Jan\n---\n"), /date like/);
});

test("the machine draws at every point of the year", () => {
  for (const rest of [1, 2, 7, 200, 364]) {
    const mins = Array.from({ length: 365 }, (_, i) => (i === 0 ? 0 : i <= rest ? (i % 9 ? 40 : 0) : -1));
    for (const day of [rest, 1]) assert.doesNotMatch(drawMachine({ mins, today: rest, rest, day, year: 2027 }), /NaN|undefined|Infinity/);
  }
  assert.match(drawMachine({ mins: Array(365).fill(-1), today: 0, rest: 1, day: 1, year: 2027 }), /364 days left/);
});
