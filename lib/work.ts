export type Project = {
  id: string; name: string; kind: string; text: string; shape: "phone" | "window";
  shots: [string, string]; labels: { base: string; how: string; a: string; b: string; glass: string };
  /** Set to true to leave a project out of the site. */
  hidden?: boolean;
};

const all: Project[] = [
  {
    id: "dharma", name: "Dharma", kind: "App", shape: "phone",
    text: "The Buddha’s words, one verse at a time. Type how you feel and it finds a verse that answers.",
    shots: ["/work/dharma-a.webp", "/work/dharma-b.webp"],
    labels: { base: "Case", how: "Verses placed by meaning", a: "A verse for today", b: "Welcome screen", glass: "Glass" },
  },
  {
    id: "nyo", name: "Nyo", kind: "App and website", shape: "window",
    text: "Learns your taste one swipe at a time, and tells you when a saved piece drops in price.",
    shots: ["/work/nyo-a.webp", "/work/nyo-b.webp"],
    labels: { base: "Browser", how: "Every shirt in the shop", a: "Home page", b: "How it learns", glass: "Glass" },
  },
  {
    id: "zhabtog", name: "Zhabtog", kind: "App", shape: "phone",
    text: "Book a verified electrician, plumber or cleaner in Thimphu, and see who is on the way.",
    shots: ["/work/zhabtog-a.webp", "/work/zhabtog-b.webp"],
    labels: { base: "Case", how: "The actual tap", a: "What needs fixing", b: "Plumber on the way", glass: "Glass" },
  },
  {
    id: "pods", name: "Jaggle Pods", kind: "Product", shape: "phone",
    text: "One place where a team and its pods work together. The pods do the chores in the open.",
    shots: ["/work/pods-a.webp", "/work/pods-b.webp"],
    labels: { base: "Case", how: "The pods", a: "Today", b: "New workspace", glass: "Glass" },
  },
];

export const projects = all.filter((p) => !p.hidden);
export const projectName = (id: string | null) => all.find((p) => p.id === id)?.name ?? null;
