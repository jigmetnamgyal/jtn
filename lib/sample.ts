import type { Entry } from "./entries.ts";

// Made-up days and visitors, for previews only. See `sample` in config.ts.
export const SAMPLE_TODAY = 128;

const spans: Record<string, [number, number][]> = {
  pods: [[1, 128]], dharma: [[20, 74], [119, 128]], zhabtog: [[52, 112]], nyo: [[88, 127]],
};
const lines: Record<string, [string, string, string][]> = {
  dharma: [
    ["Tibetan script stacks upward\nLine height has to grow with it, or the vowels on top get cut.", "Fixed clipped verses on small phones.", "Check the same thing on Android."],
    ["Silence needs a design too\nA verse with nothing under it is read twice.", "Took the buttons off the verse screen until you tap.", "Ask two people if they missed them."],
    ["Why verses clip on small phones\nThe box was measured before the font had loaded.", "Wait for the font, then measure.", "Look for the same bug in search."],
  ],
  nyo: [
    ["One photo, two screens\nThe same shirt changes colour because each screen has its own colour profile.", "A page that shows both side by side.", "Turn it into an article."],
    ["When a price feels fair\nPeople trust a drop more when they can see the old price and the date.", "Added the last three prices to a saved piece.", "Test it with one shop."],
  ],
  zhabtog: [
    ["People say a price first\nThey name what they can pay before they name the problem.", "Put the starting price beside every repair.", "Ask three plumbers if it is fair."],
    ["Load the first row early\nA list feels slow because the eye waits for the first row, not the last.", "Loaded the first five rows of the bookings screen early.", "Do the same for search."],
  ],
  pods: [
    ["One shared queue beats ten\nIt is easier to reason about one line of work than ten private ones.", "Drew how a pod hands work to a person.", "Test it with one real team."],
    ["How a pod hands work over\nIt has to say what it tried, not only what it wants.", "A handover note with three lines.", "Cut it to two."],
  ],
};

export function sampleEntries(): Entry[] {
  let s = 7;
  const q = () => (s = (16807 * s) % 2147483647) / 2147483647;
  const seen: Record<string, number> = {};
  const out: Entry[] = [];
  for (let day = 1; day <= 364; day++) {
    const a = q(), b = q();
    if (day > SAMPLE_TODAY || (a < 0.1 && day > 1 && day < SAMPLE_TODAY)) continue;
    let on = Object.keys(spans).filter((k) => spans[k].some(([f, t]) => day >= f && day <= t));
    if (on.length > 1 && day % 5) on = on.slice(1);
    const project = on[(7 * day) % on.length];
    const n = (seen[project] = (seen[project] ?? -1) + 1);
    const [learned, made, next] = lines[project][n % lines[project].length];
    out.push({ day, learned, made, next, project, mins: 5 * Math.round((20 + b * b * 85) / 5) });
  }
  out[out.length - 1] = {
    day: SAMPLE_TODAY, project: "dharma", mins: 45, figure: "words",
    learned: "Search can rank *by meaning*, not only by matching words.\nI thought search was about matching words. It can also be about distance. A model turns each sentence into a point, and points that sit close together mean similar things.\nSo “I can’t sleep” lands near a verse about letting go, even though the two share no words. Searching becomes simple: turn the question into a point, then look at its neighbours.",
    made: "A search box in Dharma. Type how you feel and it finds a verse that answers. I typed “restless” and it gave me the one about rain getting into a badly thatched house.",
    next: "Try it with *ten real sentences* from friends and see where it gets them wrong.",
  };
  return out;
}

export const sampleIdeas = [
  { idea: "A Dzongkha keyboard that fixes spelling as you type", why: "Waiting for its day." },
  { idea: "A weather app that only tells you whether to take a jacket", why: "Waiting for a cold week." },
  { idea: "A reading list that forgets what I ignore for a month", why: "Waiting for its day." },
  { idea: "An AI that writes my daily entry", why: "Dropped. Writing it is how I learn it.", dropped: true },
  { idea: "A social network for repair people", why: "Dropped. They already have one. It is a phone.", dropped: true },
];

export const sampleStats = {
  visitors: 1284,
  countries: Object.entries({ BT: 412, IN: 268, US: 171, GB: 74, AU: 63, NP: 58, SG: 41, DE: 37, TH: 33, JP: 29, CA: 27, FR: 18, NL: 15, BD: 12, AE: 9, BR: 7, KE: 5, KR: 3, NZ: 2 }).map(([code, n]) => ({ code, n })),
  days: [18, 22, 15, 31, 27, 12, 9, 24, 36, 41, 29, 20, 14, 17, 25, 33, 28, 45, 52, 38, 21, 16, 26, 30, 35, 49, 61, 74, 58, 43],
  articles: { "sentences-that-mean-the-same": [486, 214], "apps-that-work-offline": [302, 131], "four-plumbers": [377, 198], "tibetan-on-small-screens": [241, 96], "the-week-i-missed": [158, 112], "using-ai": [269, 143] } as Record<string, [number, number]>,
};
